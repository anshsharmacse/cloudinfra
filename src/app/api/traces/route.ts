import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const traceId = searchParams.get("traceId");
    const serviceName = searchParams.get("serviceName");
    const status = searchParams.get("status");
    const kind = searchParams.get("kind");

    const where: Record<string, unknown> = {};
    if (traceId) where.traceId = traceId;
    if (serviceName) where.serviceName = serviceName;
    if (status) where.status = status;
    if (kind) where.kind = kind;

    const spans = await db.traceSpan.findMany({
      where: Object.keys(where).length > 0 ? where : undefined,
      orderBy: { startTime: "desc" },
      take: traceId ? undefined : 200,
    });

    // Group by traceId
    const traceMap = new Map<string, typeof spans>();
    spans.forEach((span) => {
      const existing = traceMap.get(span.traceId) || [];
      existing.push(span);
      traceMap.set(span.traceId, existing);
    });

    const traces = Array.from(traceMap.entries()).map(([tid, traceSpans]) => {
      // Sort spans by startTime
      const sorted = traceSpans.sort((a, b) => a.startTime.getTime() - b.startTime.getTime());
      const rootSpan = sorted.find((s) => !s.parentSpanId) || sorted[0];
      const totalDuration = sorted.reduce((sum, s) => sum + s.duration, 0);
      const hasError = sorted.some((s) => s.status === "error");
      const minStart = Math.min(...sorted.map((s) => s.startTime.getTime()));
      const services = [...new Set(sorted.map((s) => s.serviceName))];
      const spanCount = sorted.length;

      return {
        traceId: tid,
        rootOperation: rootSpan?.operationName || "unknown",
        rootService: rootSpan?.serviceName || "unknown",
        duration: Math.round(totalDuration * 100) / 100,
        spanCount,
        status: hasError ? "error" : "ok",
        services,
        startTime: new Date(minStart).toISOString(),
        spans: sorted.map((s) => ({
          id: s.id,
          spanId: s.spanId,
          parentSpanId: s.parentSpanId,
          serviceName: s.serviceName,
          operationName: s.operationName,
          status: s.status,
          duration: Math.round(s.duration * 100) / 100,
          kind: s.kind,
          startTime: s.startTime.toISOString(),
          attributes: JSON.parse(s.attributes || "{}"),
        })),
      };
    });

    // Sort traces by most recent
    traces.sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime());

    // Summary stats
    const allServices = [...new Set(spans.map((s) => s.serviceName))];
    const totalTraces = traces.length;
    const errorTraces = traces.filter((t) => t.status === "error").length;
    const okTraces = totalTraces - errorTraces;
    const avgDuration = traces.length > 0
      ? Math.round(traces.reduce((sum, t) => sum + t.duration, 0) / traces.length)
      : 0;

    // Service breakdown
    const serviceStats: Record<string, { count: number; errors: number; avgDuration: number }> = {};
    traces.forEach((t) => {
      t.services.forEach((svc) => {
        if (!serviceStats[svc]) serviceStats[svc] = { count: 0, errors: 0, avgDuration: 0 };
        serviceStats[svc].count++;
        if (t.status === "error") serviceStats[svc].errors++;
        serviceStats[svc].avgDuration += t.duration;
      });
    });
    Object.values(serviceStats).forEach((s) => {
      s.avgDuration = Math.round(s.avgDuration / s.count);
    });

    return NextResponse.json({
      traces,
      summary: {
        totalTraces,
        errorTraces,
        okTraces,
        avgDuration,
        totalServices: allServices.length,
        services: allServices,
      },
      serviceStats,
    });
  } catch (error) {
    console.error("Traces API error:", error);
    return NextResponse.json(
      { error: "Failed to fetch traces" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    // Accept a single span or batch of spans
    const spansData = Array.isArray(body) ? body : [body];

    const created = [];
    for (const span of spansData) {
      const s = await db.traceSpan.create({
        data: {
          traceId: span.traceId || `trace-${Date.now()}`,
          spanId: span.spanId || `span-${Math.random().toString(36).slice(2, 10)}`,
          parentSpanId: span.parentSpanId || "",
          serviceName: span.serviceName || "unknown",
          operationName: span.operationName || "unknown",
          status: span.status || "ok",
          duration: span.duration || 0,
          kind: span.kind || "INTERNAL",
          attributes: JSON.stringify(span.attributes || {}),
        },
      });
      created.push(s);
    }
    return NextResponse.json({ created: created.length });
  } catch (error) {
    console.error("Trace create error:", error);
    return NextResponse.json(
      { error: "Failed to create trace" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const traceId = searchParams.get("traceId");
    const spanId = searchParams.get("spanId");

    if (traceId) {
      // Delete all spans for a trace
      await db.traceSpan.deleteMany({ where: { traceId } });
    } else if (spanId) {
      await db.traceSpan.deleteMany({ where: { spanId } });
    } else {
      return NextResponse.json({ error: "Missing traceId or spanId parameter" }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Trace delete error:", error);
    return NextResponse.json(
      { error: "Failed to delete trace" },
      { status: 500 }
    );
  }
}
