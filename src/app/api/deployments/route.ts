import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { Prisma } from "@prisma/client";

function formatRelativeTime(date: Date): string {
  const diff = Date.now() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}

function formatDeployment(d: any) {
  const startedAt = d.createdAt.toISOString();
  return {
    id: d.id,
    service: d.service,
    version: `v${d.version}`,
    environment: d.environment,
    status: d.status,
    deployer: d.deployedBy,
    startedAt,
    completedAt: d.status !== "in_progress" ? d.createdAt.toISOString() : null,
    duration: d.duration > 0 ? d.duration : null,
    commitHash: d.commit,
    commitMessage: d.description,
    timestamp: formatRelativeTime(d.createdAt),
  };
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search");
    const status = searchParams.get("status");
    const service = searchParams.get("service");
    const environment = searchParams.get("environment");

    const where: Prisma.DeploymentWhereInput = {};
    if (status) where.status = status;
    if (service) where.service = { contains: service };
    if (environment) where.environment = environment;
    if (search) {
      where.OR = [
        { service: { contains: search } },
        { version: { contains: search } },
        { deployedBy: { contains: search } },
        { description: { contains: search } },
      ];
    }

    const deployments = await db.deployment.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(deployments.map(formatDeployment));
  } catch (error) {
    console.error("Deployments API error:", error);
    return NextResponse.json(
      { error: "Failed to fetch deployments" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (!body.service || !body.version) {
      return NextResponse.json(
        { error: "service and version are required" },
        { status: 400 }
      );
    }

    const created = await db.deployment.create({
      data: {
        service: body.service,
        version: body.version.replace(/^v/, ""),
        environment: body.environment || "production",
        status: body.status || "success",
        deployedBy: body.deployedBy || body.deployer || "CI/CD Pipeline",
        commit: body.commit || body.commitHash || "",
        description: body.description || body.commitMessage || "",
        duration: body.duration || 0,
      },
    });

    return NextResponse.json(formatDeployment(created), { status: 201 });
  } catch (error) {
    console.error("Deployments API create error:", error);
    return NextResponse.json({ error: "Failed to create deployment" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "id is required" }, { status: 400 });
    }

    const body = await request.json();

    const updated = await db.deployment.update({
      where: { id },
      data: {
        ...(body.service !== undefined && { service: body.service }),
        ...(body.version !== undefined && { version: body.version.replace(/^v/, "") }),
        ...(body.environment !== undefined && { environment: body.environment }),
        ...(body.status !== undefined && { status: body.status }),
        ...(body.deployedBy !== undefined && { deployedBy: body.deployedBy }),
        ...(body.deployer !== undefined && { deployedBy: body.deployer }),
        ...(body.commit !== undefined && { commit: body.commit }),
        ...(body.commitHash !== undefined && { commit: body.commitHash }),
        ...(body.description !== undefined && { description: body.description }),
        ...(body.commitMessage !== undefined && { description: body.commitMessage }),
        ...(body.duration !== undefined && { duration: body.duration }),
      },
    });

    return NextResponse.json(formatDeployment(updated));
  } catch (error) {
    console.error("Deployments API update error:", error);
    return NextResponse.json({ error: "Failed to update deployment" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "id is required" }, { status: 400 });
    }

    await db.deployment.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Deployments API delete error:", error);
    return NextResponse.json({ error: "Failed to delete deployment" }, { status: 500 });
  }
}
