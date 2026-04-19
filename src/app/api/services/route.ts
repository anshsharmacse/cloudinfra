import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search");
    const status = searchParams.get("status");

    const where: Record<string, unknown> = {};
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { displayName: { contains: search } },
        { description: { contains: search } },
        { team: { contains: search } },
      ];
    }
    if (status) where.status = status;

    const services = await db.service.findMany({
      where: Object.keys(where).length > 0 ? where : undefined,
      orderBy: { createdAt: "asc" },
    });

    const now = new Date();
    const formatted = services.map((s) => {
      const diff = now.getTime() - s.lastDeployed.getTime();
      const minutes = Math.floor(diff / 60000);
      const hours = Math.floor(diff / 3600000);
      const days = Math.floor(diff / 86400000);
      let lastDeploy: string;
      if (minutes < 1) lastDeploy = "just now";
      else if (minutes < 60) lastDeploy = `${minutes} min ago`;
      else if (hours < 24) lastDeploy = `${hours} hr ago`;
      else lastDeploy = `${days}d ago`;

      return {
        id: s.id,
        name: s.displayName,
        status: s.status,
        cpu: Math.round(s.cpuUsage),
        memory: Math.round(s.memoryUsage),
        latency: Math.round(s.latency * 10) / 10,
        requestsPerSec: s.requestsPerSec,
        errorRate: Math.round(s.errorRate * 1000) / 1000,
        uptime: `${s.uptime}%`,
        version: `v${s.version}`,
        region: s.region,
        instances: 1,
        lastDeploy,
        framework: s.framework,
        port: s.port,
        team: s.team,
        description: s.description,
      };
    });

    return NextResponse.json(formatted);
  } catch (error) {
    console.error("Services API error:", error);
    return NextResponse.json(
      { error: "Failed to fetch services" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const service = await db.service.create({
      data: {
        name: body.name || body.displayName,
        displayName: body.displayName || body.name,
        status: body.status || "healthy",
        framework: body.framework || "Quarkus",
        port: body.port || 8080,
        region: body.region || "us-east-1",
        team: body.team || "Engineering",
        description: body.description || "",
        cpuUsage: body.cpu ?? 0,
        memoryUsage: body.memory ?? 0,
        latency: body.latency ?? 0,
        requestsPerSec: body.requestsPerSec ?? 0,
        errorRate: body.errorRate ?? 0,
        uptime: body.uptime ?? 99.99,
        version: body.version || "1.0.0",
      },
    });
    return NextResponse.json({ id: service.id });
  } catch (error) {
    console.error("Service create error:", error);
    return NextResponse.json(
      { error: "Failed to create service" },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Missing id parameter" }, { status: 400 });
    }

    const body = await request.json();
    const service = await db.service.update({
      where: { id },
      data: {
        ...(body.name && { name: body.name }),
        ...(body.displayName && { displayName: body.displayName }),
        ...(body.status && { status: body.status }),
        ...(body.framework !== undefined && { framework: body.framework }),
        ...(body.port !== undefined && { port: body.port }),
        ...(body.region && { region: body.region }),
        ...(body.team !== undefined && { team: body.team }),
        ...(body.description !== undefined && { description: body.description }),
        ...(body.cpu !== undefined && { cpuUsage: body.cpu }),
        ...(body.memory !== undefined && { memoryUsage: body.memory }),
        ...(body.latency !== undefined && { latency: body.latency }),
        ...(body.version && { version: body.version.replace(/^v/, "") }),
      },
    });
    return NextResponse.json({ id: service.id });
  } catch (error) {
    console.error("Service update error:", error);
    return NextResponse.json(
      { error: "Failed to update service" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Missing id parameter" }, { status: 400 });
    }

    await db.service.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Service delete error:", error);
    return NextResponse.json(
      { error: "Failed to delete service" },
      { status: 500 }
    );
  }
}
