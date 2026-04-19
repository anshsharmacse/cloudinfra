import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const metrics = await db.metricSnapshot.findMany({
      orderBy: { timestamp: "asc" },
    });

    return NextResponse.json(metrics);
  } catch (error) {
    console.error("Metrics API error:", error);
    return NextResponse.json(
      { error: "Failed to fetch metrics" },
      { status: 500 }
    );
  }
}
