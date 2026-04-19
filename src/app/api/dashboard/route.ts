import { NextResponse } from "next/server";
import { db } from "@/lib/db";

function formatRelativeTime(date: Date): string {
  const diff = Date.now() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  if (hours < 24) return `${hours} hr ago`;
  return `${days}d ago`;
}

export async function GET() {
  try {
    const [
      allServices,
      allResources,
      allAlerts,
      recentDeployments,
      recentAlerts,
      latestMetrics,
      metricSnapshots,
      teamMembers,
    ] = await Promise.all([
      db.service.findMany({ orderBy: { createdAt: "asc" } }),
      db.awsResource.findMany({ orderBy: { createdAt: "asc" } }),
      db.alert.findMany({ orderBy: { createdAt: "desc" } }),
      db.deployment.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
      db.alert.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
      db.metricSnapshot.findFirst({ orderBy: { timestamp: "desc" } }),
      db.metricSnapshot.findMany({ orderBy: { timestamp: "asc" } }),
      db.teamMember.findMany(),
    ]);

    // Service health percentage
    const healthyCount = allServices.filter((s) => s.status === "healthy").length;
    const servicesHealth = allServices.length > 0
      ? Math.round((healthyCount / allServices.length) * 1000) / 10
      : 100;

    // Total monthly cost
    const totalMonthlyCost = allResources.reduce((sum, r) => sum + r.cost, 0);

    // Active alerts
    const activeAlerts = allAlerts.filter(
      (a) => a.status === "firing" || a.status === "acknowledged"
    ).length;

    // Team member stats
    const totalTeamMembers = teamMembers.length;
    const onlineTeamMembers = teamMembers.filter(
      (m) => m.status === "online"
    ).length;

    // Format throughput data from metric snapshots
    const throughputData = metricSnapshots.map((m) => ({
      time: new Date(m.timestamp).toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone: "UTC",
      }),
      requests: m.totalRequests,
    }));

    // Format error rate data from metric snapshots
    const errorRateData = metricSnapshots.map((m) => ({
      time: new Date(m.timestamp).toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone: "UTC",
      }),
      errors:
        m.totalRequests > 0
          ? Math.round((m.totalErrors / m.totalRequests) * 10000) / 100
          : 0,
    }));

    // Format recent alerts for the dashboard
    const formattedAlerts = recentAlerts.map((a) => ({
      id: a.id,
      severity: a.severity,
      message: a.title,
      service: a.service,
      timestamp: formatRelativeTime(a.createdAt),
    }));

    // Format recent deployments for the dashboard
    const formattedDeployments = recentDeployments.map((d) => ({
      id: d.id,
      service: d.service,
      version: `v${d.version}`,
      status: d.status,
      timestamp: formatRelativeTime(d.createdAt),
    }));

    // Format team members for the dashboard
    const formattedTeamMembers = teamMembers.map((m) => ({
      id: m.id,
      name: m.name,
      role: m.role,
      status: m.status,
      avatarColor: m.avatarColor,
      initials: m.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2),
    }));

    return NextResponse.json({
      kpis: {
        servicesHealth,
        totalResources: allResources.length,
        monthlyCost: Math.round(totalMonthlyCost),
        activeAlerts,
        totalTeamMembers,
        onlineTeamMembers,
      },
      throughputData,
      errorRateData,
      cpuUsage: latestMetrics ? Math.round(latestMetrics.cpuAvg) : 0,
      memoryUsage: latestMetrics ? Math.round(latestMetrics.memoryAvg) : 0,
      recentAlerts: formattedAlerts,
      recentDeployments: formattedDeployments,
      teamMembers: formattedTeamMembers,
    });
  } catch (error) {
    console.error("Dashboard API error:", error);
    return NextResponse.json(
      { error: "Failed to fetch dashboard data" },
      { status: 500 }
    );
  }
}
