import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { Prisma } from "@prisma/client";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const severity = searchParams.get("severity");
    const status = searchParams.get("status");

    const search = searchParams.get("search");

    const where: Prisma.AlertWhereInput = {};
    if (severity) where.severity = severity;
    if (status) where.status = status;
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
        { service: { contains: search } },
        { source: { contains: search } },
      ];
    }

    const alerts = await db.alert.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    const now = new Date();
    const formatted = alerts.map((a) => {
      const diff = now.getTime() - a.createdAt.getTime();
      const minutes = Math.floor(diff / 60000);
      const hours = Math.floor(diff / 3600000);
      const days = Math.floor(diff / 86400000);
      let timestamp: string;
      if (minutes < 1) timestamp = "just now";
      else if (minutes < 60) timestamp = `${minutes} min ago`;
      else if (hours < 24) timestamp = `${hours} hr ago`;
      else timestamp = `${days}d ago`;

      return {
        id: a.id,
        severity: a.severity,
        status: a.status,
        title: a.title,
        message: a.description,
        source: a.source,
        service: a.service,
        timestamp,
      };
    });

    return NextResponse.json(formatted);
  } catch (error) {
    console.error("Alerts API error:", error);
    return NextResponse.json(
      { error: "Failed to fetch alerts" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const alert = await db.alert.create({
      data: {
        title: body.title,
        description: body.description || body.message || "",
        severity: body.severity || "info",
        source: body.source || "",
        service: body.service || "",
        region: body.region || "us-east-1",
        status: body.status || "firing",
      },
    });
    return NextResponse.json({ id: alert.id });
  } catch (error) {
    console.error("Alert create error:", error);
    return NextResponse.json(
      { error: "Failed to create alert" },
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
    const updateData: Record<string, unknown> = {};
    if (body.title !== undefined) updateData.title = body.title;
    if (body.description !== undefined) updateData.description = body.description;
    if (body.message !== undefined) updateData.description = body.message;
    if (body.severity !== undefined) updateData.severity = body.severity;
    if (body.source !== undefined) updateData.source = body.source;
    if (body.service !== undefined) updateData.service = body.service;
    if (body.region !== undefined) updateData.region = body.region;
    if (body.status !== undefined) {
      updateData.status = body.status;
      if (body.status === "resolved") {
        updateData.resolvedAt = new Date();
      }
    }

    const alert = await db.alert.update({
      where: { id },
      data: updateData,
    });
    return NextResponse.json({ id: alert.id });
  } catch (error) {
    console.error("Alert update error:", error);
    return NextResponse.json(
      { error: "Failed to update alert" },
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

    await db.alert.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Alert delete error:", error);
    return NextResponse.json(
      { error: "Failed to delete alert" },
      { status: 500 }
    );
  }
}
