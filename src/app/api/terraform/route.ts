import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search");
    const status = searchParams.get("status");
    const workspace = searchParams.get("workspace");

    const where: Record<string, unknown> = {};
    if (search) {
      where.OR = [
        { resourceType: { contains: search } },
        { resourceName: { contains: search } },
        { address: { contains: search } },
      ];
    }
    if (status) where.status = status;
    if (workspace) where.workspace = workspace;

    const states = await db.terraformState.findMany({
      where: Object.keys(where).length > 0 ? where : undefined,
      orderBy: { lastApplied: "desc" },
    });

    const now = new Date();
    const formatted = states.map((s) => {
      const diff = now.getTime() - s.lastApplied.getTime();
      const minutes = Math.floor(diff / 60000);
      const hours = Math.floor(diff / 3600000);
      const days = Math.floor(diff / 86400000);
      let lastApplied: string;
      if (minutes < 1) lastApplied = "just now";
      else if (minutes < 60) lastApplied = `${minutes}m ago`;
      else if (hours < 24) lastApplied = `${hours}h ago`;
      else lastApplied = `${days}d ago`;

      return {
        id: s.id,
        resourceType: s.resourceType,
        resourceName: s.resourceName,
        address: s.address,
        status: s.status,
        provider: s.provider,
        region: s.region,
        driftDetected: s.driftDetected,
        lastApplied,
        appliedBy: s.appliedBy,
        workspace: s.workspace,
        createdAt: s.createdAt.toISOString(),
      };
    });

    // Summary stats
    const total = formatted.length;
    const managed = formatted.filter((s) => s.status === "managed").length;
    const removed = formatted.filter((s) => s.status === "removed").length;
    const planned = formatted.filter((s) => s.status === "planned").length;
    const drifted = formatted.filter((s) => s.driftDetected).length;

    // Resource type breakdown
    const typeBreakdown: Record<string, number> = {};
    formatted.forEach((s) => {
      typeBreakdown[s.resourceType] = (typeBreakdown[s.resourceType] || 0) + 1;
    });

    // Region breakdown
    const regionBreakdown: Record<string, number> = {};
    formatted.forEach((s) => {
      regionBreakdown[s.region] = (regionBreakdown[s.region] || 0) + 1;
    });

    return NextResponse.json({
      resources: formatted,
      summary: { total, managed, removed, planned, drifted },
      typeBreakdown,
      regionBreakdown,
    });
  } catch (error) {
    console.error("Terraform API error:", error);
    return NextResponse.json(
      { error: "Failed to fetch terraform states" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const state = await db.terraformState.create({
      data: {
        resourceType: body.resourceType || "aws_instance",
        resourceName: body.resourceName || "unnamed",
        address: body.address || "",
        status: body.status || "managed",
        provider: body.provider || "aws",
        region: body.region || "us-east-1",
        driftDetected: false,
        appliedBy: body.appliedBy || "Ansh Sharma",
        workspace: body.workspace || "production",
      },
    });
    return NextResponse.json({ id: state.id });
  } catch (error) {
    console.error("Terraform create error:", error);
    return NextResponse.json(
      { error: "Failed to create terraform state" },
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
    const state = await db.terraformState.update({
      where: { id },
      data: {
        ...(body.resourceType && { resourceType: body.resourceType }),
        ...(body.resourceName && { resourceName: body.resourceName }),
        ...(body.address !== undefined && { address: body.address }),
        ...(body.status && { status: body.status }),
        ...(body.provider && { provider: body.provider }),
        ...(body.region && { region: body.region }),
        ...(body.driftDetected !== undefined && { driftDetected: body.driftDetected }),
        ...(body.appliedBy !== undefined && { appliedBy: body.appliedBy }),
        ...(body.workspace && { workspace: body.workspace }),
      },
    });
    return NextResponse.json({ id: state.id });
  } catch (error) {
    console.error("Terraform update error:", error);
    return NextResponse.json(
      { error: "Failed to update terraform state" },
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

    await db.terraformState.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Terraform delete error:", error);
    return NextResponse.json(
      { error: "Failed to delete terraform state" },
      { status: 500 }
    );
  }
}
