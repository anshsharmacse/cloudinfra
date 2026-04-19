import { NextResponse } from "next/server";
import { db } from "@/lib/db";

const typeMap: Record<string, string> = {
  ec2: "EC2",
  rds: "RDS",
  s3: "S3",
  lambda: "Lambda",
  cloudfront: "CloudFront",
  eks: "EKS",
  elb: "ELB",
  elasticache: "ElastiCache",
};

const reverseTypeMap: Record<string, string> = {
  EC2: "ec2",
  RDS: "rds",
  S3: "s3",
  Lambda: "lambda",
  CloudFront: "cloudfront",
  EKS: "eks",
  ELB: "elb",
  ElastiCache: "elasticache",
};

const statusMap: Record<string, string> = {
  running: "running",
  available: "running",
  stopped: "stopped",
  provisioning: "provisioning",
  terminated: "stopped",
  active: "running",
  deployed: "running",
};

const reverseStatusMap: Record<string, string> = {
  running: "running",
  stopped: "stopped",
  provisioning: "provisioning",
  error: "terminated",
};

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search");

    const where: Record<string, unknown> = {};
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { instanceType: { contains: search } },
        { region: { contains: search } },
        { tags: { contains: search } },
      ];
    }

    const resources = await db.awsResource.findMany({
      where: Object.keys(where).length > 0 ? where : undefined,
      orderBy: { createdAt: "asc" },
    });

    const formatted = resources.map((r) => {
      const rawTags = r.tags || "{}";
      let tags: Record<string, string> = {};
      try {
        tags = JSON.parse(rawTags);
      } catch {
        tags = {};
      }

      return {
        id: r.id,
        name: r.name,
        type: typeMap[r.type.toLowerCase()] || r.type.toUpperCase(),
        region: r.region,
        status: statusMap[r.status.toLowerCase()] || "running",
        instanceType: r.instanceType,
        cpu: r.cpu,
        memory: r.memory,
        storage: r.storage,
        cost: r.cost,
        costUnit: r.costUnit,
        tags,
        engine: tags.Engine || tags.engine || undefined,
        environment: tags.Environment || tags.environment || undefined,
      };
    });

    return NextResponse.json(formatted);
  } catch (error) {
    console.error("Infrastructure API error:", error);
    return NextResponse.json(
      { error: "Failed to fetch infrastructure" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const tags: Record<string, string> = {};
    if (body.engine) tags.Engine = body.engine;

    const resource = await db.awsResource.create({
      data: {
        name: body.name,
        type: reverseTypeMap[body.type] || body.type.toLowerCase(),
        region: body.region || "us-east-1",
        status: reverseStatusMap[body.status] || "running",
        instanceType: body.instanceType || "",
        cpu: body.cpu ?? 0,
        memory: body.memory ?? 0,
        storage: body.storage ?? 0,
        cost: body.cost ?? 0,
        costUnit: "monthly",
        tags: JSON.stringify(tags),
      },
    });
    return NextResponse.json({ id: resource.id });
  } catch (error) {
    console.error("Resource create error:", error);
    return NextResponse.json(
      { error: "Failed to create resource" },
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
    const tags: Record<string, string> = {};
    if (body.engine) tags.Engine = body.engine;

    const resource = await db.awsResource.update({
      where: { id },
      data: {
        ...(body.name && { name: body.name }),
        ...(body.type && { type: reverseTypeMap[body.type] || body.type.toLowerCase() }),
        ...(body.region && { region: body.region }),
        ...(body.status && { status: reverseStatusMap[body.status] || body.status }),
        ...(body.instanceType !== undefined && { instanceType: body.instanceType }),
        ...(body.cpu !== undefined && { cpu: body.cpu }),
        ...(body.memory !== undefined && { memory: body.memory }),
        ...(body.storage !== undefined && { storage: body.storage }),
        ...(body.cost !== undefined && { cost: body.cost }),
        ...(Object.keys(tags).length > 0 && { tags: JSON.stringify(tags) }),
      },
    });
    return NextResponse.json({ id: resource.id });
  } catch (error) {
    console.error("Resource update error:", error);
    return NextResponse.json(
      { error: "Failed to update resource" },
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

    await db.awsResource.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Resource delete error:", error);
    return NextResponse.json(
      { error: "Failed to delete resource" },
      { status: 500 }
    );
  }
}
