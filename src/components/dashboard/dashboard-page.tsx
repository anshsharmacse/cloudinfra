'use client'

import { useEffect, useState, useCallback } from 'react'
import {
  Area,
  AreaChart,
  Line,
  LineChart,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts'
import { motion } from 'framer-motion'
import {
  Activity,
  Server,
  DollarSign,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Cpu,
  HardDrive,
  Zap,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  Rocket,
  CheckCircle2,
  XCircle,
  Globe,
  ShieldCheck,
  ShieldAlert,
  Lock,
  Scan,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { InteractiveEarthMap, type RegionData } from '@/components/interactive-earth-map'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import { Progress } from '@/components/ui/progress'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { useAppStore } from '@/lib/store'
import { CostExplorer } from './cost-explorer'
import { RealtimeMetrics } from './realtime-metrics'

interface DashboardData {
  kpis: {
    servicesHealth: number
    totalResources: number
    monthlyCost: number
    activeAlerts: number
  }
  throughputData: Array<{ time: string; requests: number }>
  errorRateData: Array<{ time: string; errors: number }>
  cpuUsage: number
  memoryUsage: number
  recentAlerts: Array<{
    id: string
    severity: string
    message: string
    service: string
    timestamp: string
  }>
  recentDeployments: Array<{
    id: string
    service: string
    version: string
    status: string
    timestamp: string
  }>
}

const fallbackData: DashboardData = {
  kpis: {
    servicesHealth: 97,
    totalResources: 342,
    monthlyCost: 24680,
    activeAlerts: 3,
  },
  throughputData: [
    { time: '00:00', requests: 12400 },
    { time: '02:00', requests: 8900 },
    { time: '04:00', requests: 7200 },
    { time: '06:00', requests: 11200 },
    { time: '08:00', requests: 24600 },
    { time: '10:00', requests: 31200 },
    { time: '12:00', requests: 35800 },
    { time: '14:00', requests: 33400 },
    { time: '16:00', requests: 28900 },
    { time: '18:00', requests: 27100 },
    { time: '20:00', requests: 19800 },
    { time: '22:00', requests: 15300 },
  ],
  errorRateData: [
    { time: '00:00', errors: 0.12 },
    { time: '02:00', errors: 0.08 },
    { time: '04:00', errors: 0.05 },
    { time: '06:00', errors: 0.15 },
    { time: '08:00', errors: 0.42 },
    { time: '10:00', errors: 0.67 },
    { time: '12:00', errors: 0.89 },
    { time: '14:00', errors: 0.72 },
    { time: '16:00', errors: 0.53 },
    { time: '18:00', errors: 0.38 },
    { time: '20:00', errors: 0.22 },
    { time: '22:00', errors: 0.14 },
  ],
  cpuUsage: 67,
  memoryUsage: 74,
  recentAlerts: [
    { id: '1', severity: 'critical', message: 'API Gateway latency exceeding 2s threshold', service: 'api-gateway', timestamp: '2 min ago' },
    { id: '2', severity: 'warning', message: 'Memory usage above 85% on payment-service', service: 'payment-service', timestamp: '15 min ago' },
    { id: '3', severity: 'warning', message: 'Database connection pool near capacity', service: 'user-service', timestamp: '23 min ago' },
    { id: '4', severity: 'info', message: 'Auto-scaling triggered for auth-service', service: 'auth-service', timestamp: '1 hr ago' },
    { id: '5', severity: 'resolved', message: 'S3 bucket permission issue resolved', service: 'storage-service', timestamp: '2 hr ago' },
  ],
  recentDeployments: [
    { id: '1', service: 'api-gateway', version: 'v2.14.3', status: 'success', timestamp: '10 min ago' },
    { id: '2', service: 'payment-service', version: 'v3.2.1', status: 'success', timestamp: '45 min ago' },
    { id: '3', service: 'notification-svc', version: 'v1.8.0', status: 'in_progress', timestamp: '5 min ago' },
    { id: '4', service: 'user-service', version: 'v4.1.2', status: 'failed', timestamp: '2 hr ago' },
  ],
}

const latencyData = [
  { time: '00:00', p50: 12, p95: 45, p99: 120 },
  { time: '02:00', p50: 8, p95: 32, p99: 98 },
  { time: '04:00', p50: 6, p95: 28, p99: 85 },
  { time: '06:00', p50: 10, p95: 38, p99: 110 },
  { time: '08:00', p50: 18, p95: 65, p99: 180 },
  { time: '10:00', p50: 22, p95: 78, p99: 220 },
  { time: '12:00', p50: 25, p95: 85, p99: 245 },
  { time: '14:00', p50: 20, p95: 72, p99: 210 },
  { time: '16:00', p50: 16, p95: 58, p99: 175 },
  { time: '18:00', p50: 14, p95: 50, p99: 150 },
  { time: '20:00', p50: 11, p95: 42, p99: 125 },
  { time: '22:00', p50: 9, p95: 35, p99: 100 },
]

const awsRegions: RegionData[] = [
  { name: 'us-east-1', label: 'N. Virginia', status: 'active', instances: 18, load: 67, cost: 4280, lat: 37.5, lng: -79.4 },
  { name: 'us-west-2', label: 'Oregon', status: 'active', instances: 8, load: 42, cost: 1890, lat: 45.5, lng: -122.7 },
  { name: 'eu-west-1', label: 'Ireland', status: 'active', instances: 6, load: 35, cost: 1240, lat: 53.3, lng: -6.3 },
  { name: 'ap-southeast-1', label: 'Singapore', status: 'active', instances: 4, load: 28, cost: 860, lat: 1.3, lng: 103.8 },
  { name: 'us-east-2', label: 'Ohio', status: 'standby', instances: 2, load: 5, cost: 320, lat: 40, lng: -82.9 },
  { name: 'eu-central-1', label: 'Frankfurt', status: 'standby', instances: 0, load: 0, cost: 0, lat: 50.1, lng: 8.7 },
]

const throughputConfig: ChartConfig = {
  requests: {
    label: 'Requests',
    color: 'oklch(0.65 0.19 160)',
  },
}

const errorConfig: ChartConfig = {
  errors: {
    label: 'Error Rate %',
    color: 'oklch(0.65 0.22 25)',
  },
}

const latencyConfig: ChartConfig = {
  p50: { label: 'P50', color: 'oklch(0.65 0.19 160)' },
  p95: { label: 'P95', color: 'oklch(0.75 0.18 75)' },
  p99: { label: 'P99', color: 'oklch(0.65 0.22 25)' },
}

const costBreakdownData = [
  { name: 'Compute', cost: 8420, color: '#0d9488' },
  { name: 'Database', cost: 5890, color: '#059669' },
  { name: 'Storage', cost: 3240, color: '#14b8a6' },
  { name: 'Networking', cost: 2180, color: '#0f766e' },
  { name: 'Containers', cost: 3450, color: '#10b981' },
  { name: 'Cache', cost: 1500, color: '#047857' },
]

const costTotal = costBreakdownData.reduce((sum, d) => sum + d.cost, 0)

const costBreakdownConfig: ChartConfig = {
  compute: { label: 'Compute', color: '#0d9488' },
  database: { label: 'Database', color: '#059669' },
  storage: { label: 'Storage', color: '#14b8a6' },
  networking: { label: 'Networking', color: '#0f766e' },
  containers: { label: 'Containers', color: '#10b981' },
  cache: { label: 'Cache', color: '#047857' },
}

const servicesTrafficData = [
  { name: 'api-gateway', rps: 12500 },
  { name: 'search-service', rps: 9200 },
  { name: 'auth-service', rps: 8900 },
  { name: 'notification-svc', rps: 6800 },
  { name: 'payment-service', rps: 3400 },
]

const responseTimeData = [
  { bucket: '0-50ms', count: 45200 },
  { bucket: '50-100ms', count: 23800 },
  { bucket: '100-200ms', count: 12400 },
  { bucket: '200-500ms', count: 5600 },
  { bucket: '500ms-1s', count: 1800 },
  { bucket: '>1s', count: 400 },
]

const responseTimeConfig: ChartConfig = {
  count: { label: 'Requests', color: '#059669' },
}

function AnimatedCounter({ value, prefix = '', suffix = '', decimals = 0 }: { value: number; prefix?: string; suffix?: string; decimals?: number }) {
  const [displayed, setDisplayed] = useState(0)
  useEffect(() => {
    let start = 0
    const duration = 1200
    const increment = value / (duration / 16)
    const timer = setInterval(() => {
      start += increment
      if (start >= value) {
        setDisplayed(value)
        clearInterval(timer)
      } else {
        setDisplayed(start)
      }
    }, 16)
    return () => clearInterval(timer)
  }, [value])

  return (
    <span className="font-mono">
      {prefix}
      {displayed.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
      {suffix}
    </span>
  )
}

function SparklineMiniChart({ data, color, width = 80, height = 28 }: { data: number[]; color: string; width?: number; height?: number }) {
  const max = Math.max(...data)
  const min = Math.min(...data)
  const range = max - min || 1
  const points = data.map((v, i) => {
    const x = (i / (data.length - 1)) * width
    const y = height - ((v - min) / range) * (height - 4) - 2
    return `${x},${y}`
  }).join(' ')

  const areaPoints = `0,${height} ${points} ${width},${height}`

  return (
    <svg width={width} height={height} className="overflow-visible">
      <defs>
        <linearGradient id={`spark-grad-${color.replace(/[^a-z]/g, '')}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.2} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <polygon
        points={areaPoints}
        fill={`url(#spark-grad-${color.replace(/[^a-z]/g, '')})`}
      />
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function KpiCard({
  title,
  value,
  prefix,
  suffix,
  decimals,
  icon: Icon,
  trend,
  trendValue,
  gradientClass,
  accentClass,
  shimmerClass,
  sparkData,
  sparkColor,
}: {
  title: string
  value: number
  prefix?: string
  suffix?: string
  decimals?: number
  icon: React.ElementType
  trend?: 'up' | 'down'
  trendValue?: string
  gradientClass: string
  accentClass: string
  shimmerClass: string
  sparkData: number[]
  sparkColor: string
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <Card className={`relative overflow-hidden border-border/50 backdrop-blur-sm ${gradientClass} ${accentClass} ${shimmerClass}`}>
        <CardContent className="p-5">
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                {title}
              </p>
              <div className="text-2xl font-bold text-foreground">
                <AnimatedCounter value={value} prefix={prefix} suffix={suffix} decimals={decimals} />
              </div>
              {trend && trendValue && (
                <div className="flex items-center gap-1 text-xs">
                  {trend === 'up' ? (
                    <ArrowUpRight className="h-3 w-3 text-emerald-500" />
                  ) : (
                    <ArrowDownRight className="h-3 w-3 text-red-500" />
                  )}
                  <span className={trend === 'up' ? 'text-emerald-500' : 'text-red-500'}>
                    {trendValue}
                  </span>
                  <span className="text-muted-foreground">vs last month</span>
                </div>
              )}
            </div>
            <div className="flex flex-col items-end gap-2">
              <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${shimmerClass === 'kpi-shimmer-alert' ? 'bg-red-600/80' : shimmerClass === 'kpi-shimmer-cost' ? 'bg-amber-600/80' : shimmerClass === 'kpi-shimmer-resource' ? 'bg-sky-600/80' : 'bg-emerald-600/80'}`}>
                <Icon className="h-5 w-5 text-white" />
              </div>
              <SparklineMiniChart data={sparkData} color={sparkColor} />
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

function GaugeBar({ label, value, icon: Icon, color }: { label: string; value: number; icon: React.ElementType; color: string }) {
  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
      <CardContent className="p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Icon className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium">{label}</span>
          </div>
          <span className="text-sm font-mono font-bold">{value}%</span>
        </div>
        <Progress value={value} className={`h-2.5 ${color}`} />
        <div className="flex justify-between mt-1.5 text-[10px] text-muted-foreground">
          <span>0%</span>
          <span>100%</span>
        </div>
      </CardContent>
    </Card>
  )
}

function SeverityIcon({ severity }: { severity: string }) {
  switch (severity) {
    case 'critical':
      return <XCircle className="h-3.5 w-3.5 text-red-500" />
    case 'warning':
      return <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
    case 'resolved':
      return <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
    default:
      return <Zap className="h-3.5 w-3.5 text-sky-500" />
  }
}

function StatusDot({ status }: { status: string }) {
  const colors: Record<string, string> = {
    success: 'bg-emerald-500',
    failed: 'bg-red-500',
    in_progress: 'bg-sky-500 animate-pulse',
    rolled_back: 'bg-amber-500',
  }
  return <div className={`h-2 w-2 rounded-full ${colors[status] || 'bg-slate-500'}`} />
}

function RegionMap() {
  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-sm font-semibold">AWS Regions</CardTitle>
            <CardDescription className="text-xs">Global deployment regions</CardDescription>
          </div>
          <Globe className="h-4 w-4 text-muted-foreground" />
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="rounded-lg border border-border/30 overflow-hidden">
          <InteractiveEarthMap regions={awsRegions} showLegend={false} />
        </div>
        {/* Region legend */}
        <div className="flex flex-wrap gap-3 mt-3">
          {awsRegions.map((region) => (
            <div key={region.name} className="flex items-center gap-1.5">
              <div className={`h-2 w-2 rounded-full ${region.status === 'active' ? 'bg-emerald-500' : 'bg-slate-500'}`} />
              <span className="text-[10px] text-muted-foreground font-mono">{region.name}</span>
              {region.status === 'active' && (
                <span className="text-[10px] text-muted-foreground/60">({region.instances})</span>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

interface InfraResource {
  id: string
  name: string
  type: string
  status: string
  cost: number
  region: string
}

const COST_COLORS = ['#10b981', '#0ea5e9', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16']

// ─── Uptime Monitor Data (hardcoded, last 30 days) ────────────────────
const uptimeData = [
  99.98, 99.99, 100, 99.97, 99.95, 99.99, 100, 100, 99.98, 99.96,
  98.20, 99.90, 100, 99.99, 100, 100, 99.98, 99.99, 99.87, 100,
  100, 99.99, 100, 99.95, 100, 99.99, 99.98, 100, 99.99, 99.97,
]

// Generate recent incidents with real-time dates (relative to today)
function getRecentIncidents() {
  const now = new Date()
  const fmt = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  return [
    { id: '1', title: 'API Gateway partial outage', status: 'resolved' as const, date: fmt(new Date(now.getTime() - 3 * 86400000)), duration: '23 min', impact: 'High' },
    { id: '2', title: 'Database connection pool exhaustion', status: 'resolved' as const, date: fmt(new Date(now.getTime() - 7 * 86400000)), duration: '12 min', impact: 'Medium' },
    { id: '3', title: 'Payment service latency spike', status: 'investigating' as const, date: fmt(new Date(now.getTime() - 1 * 86400000)), duration: 'Ongoing', impact: 'Low' },
    { id: '4', title: 'CDN cache invalidation error', status: 'resolved' as const, date: fmt(new Date(now.getTime() - 14 * 86400000)), duration: '8 min', impact: 'Low' },
  ]
}
const recentIncidents = getRecentIncidents()

// ─── API Response Code Distribution Data ──────────────────────────────
const responseCodeData = [
  { name: '2xx', value: 95.2, fill: '#10b981' },
  { name: '3xx', value: 2.1, fill: '#0ea5e9' },
  { name: '4xx', value: 2.0, fill: '#f59e0b' },
  { name: '5xx', value: 0.7, fill: '#ef4444' },
]

const responseCodeConfig: ChartConfig = {
  '2xx': { label: '2xx Success', color: '#10b981' },
  '3xx': { label: '3xx Redirect', color: '#0ea5e9' },
  '4xx': { label: '4xx Client Error', color: '#f59e0b' },
  '5xx': { label: '5xx Server Error', color: '#ef4444' },
}

// ─── Service Dependency Map Data ──────────────────────────────
const depNodes = [
  { id: 'api-gw', label: 'API Gateway', x: 280, y: 50, status: 'healthy' },
  { id: 'auth', label: 'Auth Service', x: 140, y: 140, status: 'healthy' },
  { id: 'user', label: 'User Service', x: 420, y: 140, status: 'warning' },
  { id: 'pay', label: 'Payment Svc', x: 100, y: 240, status: 'healthy' },
  { id: 'search', label: 'Search Svc', x: 280, y: 240, status: 'healthy' },
  { id: 'notif', label: 'Notification', x: 460, y: 240, status: 'healthy' },
]

const depEdges = [
  { from: 'api-gw', to: 'auth' },
  { from: 'api-gw', to: 'user' },
  { from: 'auth', to: 'user' },
  { from: 'auth', to: 'pay' },
  { from: 'user', to: 'search' },
  { from: 'user', to: 'notif' },
  { from: 'pay', to: 'notif' },
]

const statusColors: Record<string, string> = {
  healthy: '#10b981',
  warning: '#f59e0b',
  critical: '#ef4444',
}

function ServiceDependencyMap() {
  const [hoveredNode, setHoveredNode] = useState<string | null>(null)

  const connectedNodes = new Set<string>()
  const connectedEdges = new Set<string>()
  if (hoveredNode) {
    connectedNodes.add(hoveredNode)
    depEdges.forEach((e, i) => {
      if (e.from === hoveredNode) {
        connectedNodes.add(e.to)
        connectedEdges.add(`e${i}`)
      }
      if (e.to === hoveredNode) {
        connectedNodes.add(e.from)
        connectedEdges.add(`e${i}`)
      }
    })
  }

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-sm font-semibold">Service Dependencies</CardTitle>
            <CardDescription className="text-xs">Hover to trace connections</CardDescription>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <div className="h-2 w-2 rounded-full bg-emerald-500" />
              <span className="text-[9px] text-muted-foreground">Healthy</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="h-2 w-2 rounded-full bg-amber-500" />
              <span className="text-[9px] text-muted-foreground">Warning</span>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <svg viewBox="0 0 560 300" className="w-full h-auto" role="img" aria-label="Service dependency graph">
          <defs>
            <marker id="arrowhead" markerWidth="6" markerHeight="4" refX="6" refY="2" orient="auto">
              <polygon points="0 0, 6 2, 0 4" fill={hoveredNode ? 'oklch(0.65 0.19 160)' : 'oklch(0.5 0 0 / 0.25)'} />
            </marker>
          </defs>
          {/* Edges */}
          {depEdges.map((edge, i) => {
            const fromNode = depNodes.find(n => n.id === edge.from)!
            const toNode = depNodes.find(n => n.id === edge.to)!
            const isActive = hoveredNode === null || connectedEdges.has(`e${i}`)
            const isHovered = hoveredNode !== null && connectedEdges.has(`e${i}`)
            return (
              <line
                key={i}
                x1={fromNode.x}
                y1={fromNode.y}
                x2={toNode.x}
                y2={toNode.y}
                stroke={isHovered ? 'oklch(0.65 0.19 160)' : isActive ? 'oklch(0.5 0 0 / 0.2)' : 'oklch(0.5 0 0 / 0.07)'}
                strokeWidth={isHovered ? 2 : 1.5}
                strokeDasharray={isHovered ? 'none' : '4 3'}
                markerEnd="url(#arrowhead)"
                className="transition-all duration-200"
              />
            )
          })}
          {/* Nodes */}
          {depNodes.map((node) => {
            const isActive = hoveredNode === null || connectedNodes.has(node.id)
            const isHovered = hoveredNode === node.id
            const r = isHovered ? 28 : 26
            const color = statusColors[node.status] || '#10b981'
            return (
              <g
                key={node.id}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredNode(node.id)}
                onMouseLeave={() => setHoveredNode(null)}
              >
                <motion.circle
                  cx={node.x}
                  cy={node.y}
                  r={r}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: isActive ? 1 : 0.2 }}
                  transition={{ duration: 0.4, delay: depNodes.indexOf(node) * 0.08, type: 'spring' }}
                  fill={isActive ? `oklch(0.5 0 0 / 0.08)` : 'oklch(0.5 0 0 / 0.03)'}
                  stroke={color}
                  strokeWidth={isHovered ? 2.5 : 1.5}
                  style={{ transformOrigin: `${node.x}px ${node.y}px` }}
                  className="transition-all duration-200"
                />
                {/* Glow on hover */}
                {isHovered && (
                  <motion.circle
                    cx={node.x}
                    cy={node.y}
                    r={r + 4}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.15 }}
                    fill={color}
                    style={{ transformOrigin: `${node.x}px ${node.y}px` }}
                  />
                )}
                <text
                  x={node.x}
                  y={node.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  className="text-[8px] font-semibold fill-foreground select-none pointer-events-none"
                  style={{ opacity: isActive ? 1 : 0.2, transition: 'opacity 0.2s' }}
                >
                  {node.label.split(' ')[0]}
                </text>
                <text
                  x={node.x}
                  y={node.y + 10}
                  textAnchor="middle"
                  dominantBaseline="central"
                  className="text-[7px] fill-muted-foreground select-none pointer-events-none"
                  style={{ opacity: isActive ? 0.7 : 0.15, transition: 'opacity 0.2s' }}
                >
                  {node.label.split(' ').slice(1).join(' ')}
                </text>
              </g>
            )
          })}
        </svg>
      </CardContent>
    </Card>
  )
}

// ─── Network Traffic Data (dynamically generated, last 24h) ──────────
const networkTrafficConfig: ChartConfig = {
  inbound: { label: 'Inbound (MB)', color: 'oklch(0.65 0.19 160)' },
  outbound: { label: 'Outbound (MB)', color: 'oklch(0.6 0.15 250)' },
}

function generateNetworkTrafficData() {
  const now = new Date()
  const data = []
  for (let i = 23; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 3600000)
    const hour = d.getHours()
    const label = `${hour.toString().padStart(2, '0')}:00`
    const isPeak = hour >= 9 && hour <= 17
    const baseIn = isPeak ? 320 : 120
    const baseOut = isPeak ? 480 : 180
    data.push({
      time: label,
      inbound: Math.round(baseIn + Math.random() * 80 - 40),
      outbound: Math.round(baseOut + Math.random() * 120 - 60),
    })
  }
  return data
}
const networkTrafficData = generateNetworkTrafficData()

function NetworkTrafficWidget() {
  const totalIn = networkTrafficData.reduce((s, d) => s + d.inbound, 0)
  const totalOut = networkTrafficData.reduce((s, d) => s + d.outbound, 0)
  const totalGB = ((totalIn + totalOut) / 1024).toFixed(1)

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-sm font-semibold">Network Traffic</CardTitle>
            <CardDescription className="text-xs">Inbound &amp; outbound · Last 24h</CardDescription>
          </div>
          <Badge variant="outline" className="text-[10px] px-1.5 py-0">
            {totalGB} GB total
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex items-center gap-4 mb-3">
          <div className="flex items-center gap-2">
            <div className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            <span className="text-[10px] text-muted-foreground">In {(totalIn / 1024).toFixed(1)} GB</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-2.5 w-2.5 rounded-full bg-violet-500" />
            <span className="text-[10px] text-muted-foreground">Out {(totalOut / 1024).toFixed(1)} GB</span>
          </div>
        </div>
        <ChartContainer config={networkTrafficConfig} className="h-[180px] w-full">
          <AreaChart data={networkTrafficData}>
            <defs>
              <linearGradient id="gradNetIn" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="oklch(0.65 0.19 160)" stopOpacity={0.35} />
                <stop offset="100%" stopColor="oklch(0.65 0.19 160)" stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="gradNetOut" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="oklch(0.6 0.15 250)" stopOpacity={0.3} />
                <stop offset="100%" stopColor="oklch(0.6 0.15 250)" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="oklch(1 0 0 / 5%)" />
            <XAxis dataKey="time" tickLine={false} axisLine={false} tick={{ fontSize: 9 }} stroke="oklch(0.5 0 0)" interval={3} />
            <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 9 }} stroke="oklch(0.5 0 0)" tickFormatter={(v: number) => `${v}M`} width={36} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Area type="monotone" dataKey="outbound" stroke="oklch(0.6 0.15 250)" fill="url(#gradNetOut)" strokeWidth={1.5} stackId="1" animationDuration={1200} />
            <Area type="monotone" dataKey="inbound" stroke="oklch(0.65 0.19 160)" fill="url(#gradNetIn)" strokeWidth={1.5} stackId="1" animationDuration={1200} />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

// ─── Security Posture Card ──────────────────────────────
function SecurityPostureCard() {
  const score = 94
  const circumference = 2 * Math.PI * 58
  const offset = circumference * (1 - score / 100)

  const checks = [
    { label: 'SSL Certificates', status: 'valid' as const, icon: Lock },
    { label: 'Firewall Rules', status: 'active' as const, icon: ShieldCheck },
    { label: 'IAM Policies', status: 'compliant' as const, icon: ShieldCheck },
    { label: 'Vulnerability Scan', status: 'clean' as const, icon: Scan },
  ]

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-sm font-semibold">Security Posture</CardTitle>
            <CardDescription className="text-xs">Infrastructure security score</CardDescription>
          </div>
          <ShieldAlert className="h-4 w-4 text-amber-500" />
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex flex-col sm:flex-row items-center gap-6">
          {/* SVG Security Score Ring */}
          <div className="relative flex-shrink-0">
            <svg width="130" height="130" viewBox="0 0 130 130">
              <circle
                cx={65}
                cy={65}
                r={58}
                fill="none"
                stroke="oklch(0.5 0 0 / 0.08)"
                strokeWidth={8}
              />
              <motion.circle
                cx={65}
                cy={65}
                r={58}
                fill="none"
                stroke={score >= 90 ? '#10b981' : score >= 70 ? '#f59e0b' : '#ef4444'}
                strokeWidth={8}
                strokeLinecap="round"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset: offset }}
                transition={{ duration: 1.5, ease: 'easeOut', delay: 0.4 }}
                transform="rotate(-90 65 65)"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={`text-2xl font-bold font-mono ${score >= 90 ? 'text-emerald-500' : score >= 70 ? 'text-amber-500' : 'text-red-500'}`}>
                {score}%
              </span>
              <span className="text-[9px] text-muted-foreground">Security</span>
            </div>
          </div>
          {/* Breakdown */}
          <div className="flex-1 space-y-3 w-full">
            {checks.map((check) => {
              const Icon = check.icon
              return (
                <div key={check.label} className="flex items-center justify-between p-2.5 rounded-lg bg-muted/20 hover:bg-muted/30 transition-colors">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-7 w-7 items-center justify-center rounded-md bg-emerald-500/10">
                      <Icon className="h-3.5 w-3.5 text-emerald-500" />
                    </div>
                    <span className="text-xs font-medium">{check.label}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                    <span className="text-[10px] text-emerald-500 font-medium capitalize">{check.status}</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export function DashboardPage() {
  const { setCurrentView } = useAppStore()
  const [data, setData] = useState<DashboardData | null>(null)
  const [infraResources, setInfraResources] = useState<InfraResource[]>([])
  const [loading, setLoading] = useState(true)
  const [lastFetched, setLastFetched] = useState<string>('')

  const fetchDashboard = useCallback(async () => {
    try {
      const res = await fetch('/api/dashboard')
      if (res.ok) {
        const json = await res.json()
        setData(json)
      } else {
        setData(fallbackData)
      }
    } catch {
      setData(fallbackData)
    } finally {
      setLastFetched(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }))
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchDashboard()
    const interval = setInterval(fetchDashboard, 30000)
    return () => clearInterval(interval)
  }, [fetchDashboard])

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <Skeleton className="h-8 w-48 mb-1" />
          <Skeleton className="h-4 w-80" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Skeleton className="h-72 rounded-xl" />
          <Skeleton className="h-72 rounded-xl" />
        </div>
      </div>
    )
  }

  if (!data) return null

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="space-y-6 mesh-gradient-teal"
    >
      {/* Page Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary/15 to-primary/5 border border-primary/20 shadow-sm shadow-primary/5">
              <img src="/logo.png" alt="Cloud Infrastructure" className="h-9 w-9 object-contain rounded-lg" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-animated-gradient">Dashboard</h1>
              <p className="text-sm text-muted-foreground mt-0.5">
                Real-time overview of your cloud infrastructure{lastFetched ? ` · Last fetched ${lastFetched}` : ''}
              </p>
            </div>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-2.5 px-4 py-2.5 rounded-lg bg-gradient-to-r from-primary/10 to-rose-500/10 border border-primary/20 shadow-sm">
          <img src="/logo.png" alt="" className="h-5 w-5 rounded" />
          <span className="text-sm font-bold text-foreground tracking-wide">Made by Ansh</span>
          <span className="text-rose-500">♥</span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard
          title="Services Health"
          value={data.kpis.servicesHealth}
          suffix="%"
          decimals={1}
          icon={Activity}
          trend="up"
          trendValue="+2.1%"
          gradientClass="kpi-gradient-health"
          accentClass="kpi-accent-health"
          shimmerClass="kpi-shimmer-health"
          sparkData={[94, 95, 96, 95, 97, 96, 97, 98, 97, 97, 96, 97]}
          sparkColor="#10b981"
        />
        <KpiCard
          title="Total Resources"
          value={data.kpis.totalResources}
          icon={Server}
          trend="up"
          trendValue="+18"
          gradientClass="kpi-gradient-resource"
          accentClass="kpi-accent-resource"
          shimmerClass="kpi-shimmer-resource"
          sparkData={[298, 305, 310, 318, 320, 325, 328, 332, 335, 338, 340, 342]}
          sparkColor="#0ea5e9"
        />
        <KpiCard
          title="Monthly Cost"
          value={data.kpis.monthlyCost}
          prefix="$"
          decimals={0}
          icon={DollarSign}
          trend="down"
          trendValue="-3.2%"
          gradientClass="kpi-gradient-cost"
          accentClass="kpi-accent-cost"
          shimmerClass="kpi-shimmer-cost"
          sparkData={[28500, 27800, 26200, 25900, 26800, 25500, 25200, 24900, 25100, 24800, 24700, 24680]}
          sparkColor="#f59e0b"
        />
        <KpiCard
          title="Active Alerts"
          value={data.kpis.activeAlerts}
          icon={AlertTriangle}
          gradientClass="kpi-gradient-alert"
          accentClass="kpi-accent-alert"
          shimmerClass="kpi-shimmer-alert"
          sparkData={[5, 4, 6, 3, 4, 2, 3, 5, 4, 3, 2, 3]}
          sparkColor="#ef4444"
        />
      </div>

      {/* Cost Breakdown + System Health Score */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Cost Breakdown by Resource Type */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
        >
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">Cost Breakdown by Resource Type</CardTitle>
              <CardDescription className="text-xs">Monthly spend distribution</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <ChartContainer config={costBreakdownConfig} className="h-[200px] w-[200px] flex-shrink-0">
                  <PieChart>
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Pie
                      data={costBreakdownData}
                      dataKey="cost"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={85}
                      paddingAngle={2}
                    >
                      {costBreakdownData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={costBreakdownData[index].color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ChartContainer>
                <div className="flex-1 space-y-2 min-w-0">
                  {costBreakdownData.map((item) => {
                    const pct = ((item.cost / costTotal) * 100).toFixed(1)
                    return (
                      <div key={item.name} className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <div className="h-2.5 w-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
                          <span className="text-muted-foreground">{item.name}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-medium">${item.cost.toLocaleString()}</span>
                          <span className="text-muted-foreground w-11 text-right">{pct}%</span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* System Health Score */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">System Health Score</CardTitle>
              <CardDescription className="text-xs">Overall infrastructure health</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="flex flex-col items-center">
                {/* SVG Circular Progress Ring */}
                <div className="relative">
                  <svg width="160" height="160" viewBox="0 0 160 160">
                    {/* Background circle */}
                    <circle
                      cx={80}
                      cy={80}
                      r={65}
                      fill="none"
                      stroke="oklch(0.5 0 0 / 0.1)"
                      strokeWidth={10}
                    />
                    {/* Progress circle */}
                    <motion.circle
                      cx={80}
                      cy={80}
                      r={65}
                      fill="none"
                      stroke="#10b981"
                      strokeWidth={10}
                      strokeLinecap="round"
                      strokeDasharray={2 * Math.PI * 65}
                      initial={{ strokeDashoffset: 2 * Math.PI * 65 }}
                      animate={{ strokeDashoffset: 2 * Math.PI * 65 * (1 - 0.97) }}
                      transition={{ duration: 1.5, ease: "easeOut", delay: 0.3 }}
                      transform="rotate(-90 80 80)"
                    />
                  </svg>
                  {/* Center text */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-bold text-emerald-500">97%</span>
                    <span className="text-[10px] text-muted-foreground mt-0.5">System Health</span>
                  </div>
                </div>
                {/* Mini stats */}
                <div className="flex gap-6 mt-4">
                  <div className="text-center">
                    <p className="text-lg font-bold font-mono">8</p>
                    <p className="text-[10px] text-muted-foreground">Services</p>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-bold font-mono">342</p>
                    <p className="text-[10px] text-muted-foreground">Resources</p>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-bold font-mono">99.98%</p>
                    <p className="text-[10px] text-muted-foreground">Uptime</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Top Services by Traffic */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.25 }}
      >
        <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary" />
                Top Services by Traffic
              </CardTitle>
              <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                req/sec
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-3">
              {servicesTrafficData.map((service, index) => {
                const maxRps = Math.max(...servicesTrafficData.map(s => s.rps))
                const widthPct = (service.rps / maxRps) * 100
                return (
                  <div
                    key={service.name}
                    className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-muted/30 transition-colors group"
                  >
                    <span className="text-xs font-mono font-bold text-muted-foreground w-5 text-center">
                      {index + 1}
                    </span>
                    <span className="text-xs font-mono font-medium w-36 truncate group-hover:text-foreground transition-colors">
                      {service.name}
                    </span>
                    <div className="flex-1 h-6 bg-muted/40 rounded-md overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-primary/30 to-primary/5 rounded-md transition-all duration-700 group-hover:from-primary/40 group-hover:to-primary/10"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                    <span className="text-xs font-mono font-medium w-16 text-right">
                      {service.rps.toLocaleString()}
                    </span>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Response Time Distribution */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Clock className="h-4 w-4 text-primary" />
                Response Time Distribution
              </CardTitle>
              <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                Last 24h
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <ChartContainer config={responseTimeConfig} className="h-[250px] w-full">
              <BarChart data={responseTimeData} layout="vertical">
                <defs>
                  <linearGradient id="barGradientResponse" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#059669" stopOpacity={1} />
                    <stop offset="100%" stopColor="#10b981" stopOpacity={0.4} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(1 0 0 / 5%)" horizontal={false} />
                <XAxis type="number" tickLine={false} axisLine={false} tick={{ fontSize: 10 }} stroke="oklch(0.5 0 0)" tickFormatter={(v: number) => `${(v / 1000).toFixed(0)}k`} />
                <YAxis type="category" dataKey="bucket" tickLine={false} axisLine={false} tick={{ fontSize: 10 }} stroke="oklch(0.5 0 0)" width={60} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="count" fill="url(#barGradientResponse)" radius={[0, 4, 4, 0]} animationDuration={1500} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </motion.div>

      {/* Charts Row - 3 columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm h-full">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-sm font-semibold">Request Throughput</CardTitle>
                  <CardDescription className="text-xs">Requests per minute</CardDescription>
                </div>
                <Badge variant="outline" className="text-emerald-500 border-emerald-500/30 text-[10px] badge-glow-success">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  Live
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <ChartContainer config={throughputConfig} className="h-[220px] w-full">
                <AreaChart data={data.throughputData}>
                  <defs>
                    <linearGradient id="fillRequests" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="oklch(0.65 0.19 160)" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="oklch(0.65 0.19 160)" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(1 0 0 / 5%)" />
                  <XAxis dataKey="time" tickLine={false} axisLine={false} tick={{ fontSize: 10 }} stroke="oklch(0.5 0 0)" />
                  <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 10 }} stroke="oklch(0.5 0 0)" tickFormatter={(v: number) => `${(v / 1000).toFixed(0)}k`} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Area
                    type="monotone"
                    dataKey="requests"
                    stroke="oklch(0.65 0.19 160)"
                    fill="url(#fillRequests)"
                    strokeWidth={2}
                    animationDuration={1500}
                  />
                </AreaChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm h-full">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-sm font-semibold">Error Rate</CardTitle>
                  <CardDescription className="text-xs">Error percentage over time</CardDescription>
                </div>
                <Badge variant="outline" className="text-amber-500 border-amber-500/30 text-[10px]">
                  <TrendingDown className="h-3 w-3 mr-1" />
                  Monitoring
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <ChartContainer config={errorConfig} className="h-[220px] w-full">
                <AreaChart data={data.errorRateData}>
                  <defs>
                    <linearGradient id="fillErrors" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="oklch(0.65 0.22 25)" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="oklch(0.65 0.22 25)" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(1 0 0 / 5%)" />
                  <XAxis dataKey="time" tickLine={false} axisLine={false} tick={{ fontSize: 10 }} stroke="oklch(0.5 0 0)" />
                  <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 10 }} stroke="oklch(0.5 0 0)" tickFormatter={(v: number) => `${v}%`} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Area
                    type="monotone"
                    dataKey="errors"
                    stroke="oklch(0.65 0.22 25)"
                    fill="url(#fillErrors)"
                    strokeWidth={2}
                    animationDuration={1500}
                  />
                </AreaChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </motion.div>

        {/* Latency Chart - NEW */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.35 }}
        >
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm h-full">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-sm font-semibold">Latency</CardTitle>
                  <CardDescription className="text-xs">P50 / P95 / P99 percentiles</CardDescription>
                </div>
                <Badge variant="outline" className="text-sky-500 border-sky-500/30 text-[10px]">
                  <Clock className="h-3 w-3 mr-1" />
                  Real-time
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <ChartContainer config={latencyConfig} className="h-[220px] w-full">
                <LineChart data={latencyData}>
                  <defs>
                    <linearGradient id="fillP50" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="oklch(0.65 0.19 160)" stopOpacity={0.15} />
                      <stop offset="100%" stopColor="oklch(0.65 0.19 160)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(1 0 0 / 5%)" />
                  <XAxis dataKey="time" tickLine={false} axisLine={false} tick={{ fontSize: 10 }} stroke="oklch(0.5 0 0)" />
                  <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 10 }} stroke="oklch(0.5 0 0)" tickFormatter={(v: number) => `${v}ms`} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line type="monotone" dataKey="p50" stroke="oklch(0.65 0.19 160)" strokeWidth={2} dot={false} animationDuration={1500} />
                  <Line type="monotone" dataKey="p95" stroke="oklch(0.75 0.18 75)" strokeWidth={1.5} dot={false} strokeDasharray="4 2" animationDuration={1500} />
                  <Line type="monotone" dataKey="p99" stroke="oklch(0.65 0.22 25)" strokeWidth={1.5} dot={false} strokeDasharray="2 2" animationDuration={1500} />
                </LineChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Network Traffic Overview + Security Posture */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.36 }}
        >
          <NetworkTrafficWidget />
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.37 }}
        >
          <SecurityPostureCard />
        </motion.div>
      </div>

      {/* Service Dependency Map */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.38 }}
      >
        <ServiceDependencyMap />
      </motion.div>

      {/* Region Map + System Resources + Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Region Map - NEW */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <RegionMap />
        </motion.div>

        {/* System Resources */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.45 }}
          className="space-y-4"
        >
          <GaugeBar label="CPU Usage" value={data.cpuUsage} icon={Cpu} color="[&>[data-slot=progress-indicator]]:bg-emerald-500" />
          <GaugeBar label="Memory Usage" value={data.memoryUsage} icon={HardDrive} color="[&>[data-slot=progress-indicator]]:bg-sky-500" />
        </motion.div>

        {/* Recent Alerts */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
        >
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm h-full card-accent-left-red">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold">Recent Alerts</CardTitle>
                <AlertTriangle className="h-4 w-4 text-amber-500" />
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <ScrollArea className="h-[200px]">
                <div className="space-y-3 data-table-container">
                  {data.recentAlerts.map((alert) => (
                    <div key={alert.id} className="flex items-start gap-3 p-2 rounded-lg hover:bg-muted/30 transition-colors">
                      <SeverityIcon severity={alert.severity} />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-foreground truncate">
                          {alert.message}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[10px] text-muted-foreground font-mono">
                            {alert.service}
                          </span>
                          <span className="text-[10px] text-muted-foreground">
                            {alert.timestamp}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Recent Deployments - Full Width */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.6 }}
      >
        <Card className="border-border/50 bg-card/50 backdrop-blur-sm card-accent-left-green">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CardTitle className="text-sm font-semibold">Recent Deployments</CardTitle>
                <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                  Last 24h
                </Badge>
              </div>
              <Rocket className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-3 data-table-container">
              {data.recentDeployments.map((dep) => (
                <div key={dep.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/20 hover:bg-muted/40 transition-colors">
                  <div className="flex items-center gap-3">
                    <StatusDot status={dep.status} />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold font-mono">{dep.service}</span>
                        <Badge variant="outline" className="text-[9px] px-1.5 py-0">
                          {dep.version}
                        </Badge>
                      </div>
                      <span className="text-[10px] text-muted-foreground">{dep.timestamp}</span>
                    </div>
                  </div>
                  <span className={`text-[10px] font-medium capitalize px-2 py-0.5 rounded-full ${
                    dep.status === 'success' ? 'bg-emerald-500/10 text-emerald-500' :
                    dep.status === 'failed' ? 'bg-red-500/10 text-red-500' :
                    dep.status === 'in_progress' ? 'bg-sky-500/10 text-sky-500' :
                    'bg-amber-500/10 text-amber-500'
                  }`}>
                    {dep.status.replace('_', ' ')}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Uptime Monitor + API Response Code Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Uptime Monitor Widget */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.65 }}
        >
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-sm font-semibold">Uptime Monitor</CardTitle>
                  <CardDescription className="text-xs">Last 30 days availability</CardDescription>
                </div>
                <Badge variant="outline" className="text-emerald-500 border-emerald-500/30 text-[10px]">
                  <Activity className="h-3 w-3 mr-1" />
                  Monitoring
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-0 space-y-4">
              {/* Current uptime percentage */}
              <div className="flex items-center gap-3">
                <div className="text-3xl font-bold font-mono text-emerald-500">99.97%</div>
                <div className="text-[10px] text-muted-foreground leading-tight">overall uptime<br />30 day avg</div>
              </div>

              {/* Timeline bars - 30 days */}
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <span className="text-[9px] text-muted-foreground w-6">30d</span>
                  <div className="flex gap-[3px] flex-1">
                    {uptimeData.map((uptime, i) => {
                      const color = uptime >= 99.95 ? 'bg-emerald-500' : uptime >= 99 ? 'bg-amber-500' : 'bg-red-500'
                      const opacity = uptime >= 99.95 ? 1 : uptime >= 99 ? 0.85 : 1
                      const dayDate = new Date()
                      dayDate.setDate(dayDate.getDate() - (29 - i))
                      const label = `${dayDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}: ${uptime}%`
                      return (
                        <Tooltip key={i}>
                          <TooltipTrigger asChild>
                            <motion.div
                              className={`flex-1 h-[18px] rounded-[2px] cursor-pointer hover:opacity-80 transition-opacity ${color}`}
                              style={{ opacity }}
                              initial={{ scaleY: 0 }}
                              animate={{ scaleY: 1 }}
                              transition={{ duration: 0.3, delay: 0.65 + i * 0.03, ease: 'easeOut' }}
                              whileHover={{ scale: 1.3 }}
                            />
                          </TooltipTrigger>
                          <TooltipContent side="top" className="text-[10px] font-mono">
                            {label}
                          </TooltipContent>
                        </Tooltip>
                      )
                    })}
                  </div>
                </div>
                {/* Legend */}
                <div className="flex items-center gap-3 pl-7">
                  <div className="flex items-center gap-1"><div className="h-2 w-2 rounded-sm bg-emerald-500" /><span className="text-[9px] text-muted-foreground">{'\u2265'}99.95%</span></div>
                  <div className="flex items-center gap-1"><div className="h-2 w-2 rounded-sm bg-amber-500" /><span className="text-[9px] text-muted-foreground">99–99.95%</span></div>
                  <div className="flex items-center gap-1"><div className="h-2 w-2 rounded-sm bg-red-500" /><span className="text-[9px] text-muted-foreground">{'<'}99%</span></div>
                </div>
              </div>

              {/* Recent incidents */}
              <div className="space-y-2">
                <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Recent Incidents</p>
                <ScrollArea className="max-h-[140px]">
                  <div className="space-y-1.5 pr-2">
                    {recentIncidents.map((incident) => (
                      <div key={incident.id} className="flex items-center justify-between p-2 rounded-lg bg-muted/20 hover:bg-muted/40 transition-colors">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className={`h-2 w-2 rounded-full flex-shrink-0 ${incident.status === 'resolved' ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'}`} />
                          <div className="min-w-0">
                            <p className="text-xs font-medium truncate">{incident.title}</p>
                            <p className="text-[10px] text-muted-foreground">{incident.date} {'\u00B7'} {incident.duration}</p>
                          </div>
                        </div>
                        <Badge variant="outline" className={`text-[9px] px-1.5 py-0 flex-shrink-0 ml-2 ${incident.status === 'resolved' ? 'text-emerald-500 border-emerald-500/20' : 'text-amber-500 border-amber-500/20'}`}>
                          {incident.status === 'resolved' ? 'Resolved' : 'Investigating'}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* API Response Code Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.7 }}
        >
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm h-full">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-sm font-semibold">API Response Code Distribution</CardTitle>
                  <CardDescription className="text-xs">HTTP status code breakdown</CardDescription>
                </div>
                <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                  Last 24h
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <ChartContainer config={responseCodeConfig} className="h-[200px] w-[200px] flex-shrink-0">
                  <PieChart>
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Pie
                      data={responseCodeData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={85}
                      paddingAngle={2}
                    >
                      {responseCodeData.map((entry, index) => (
                        <Cell key={`code-cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                  </PieChart>
                </ChartContainer>
                <div className="flex-1 space-y-3 min-w-0 w-full">
                  {responseCodeData.map((item) => (
                    <div key={item.name} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <div className="h-2.5 w-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: item.fill }} />
                          <span className="font-mono font-medium">{item.name}</span>
                        </div>
                        <span className="font-mono font-bold">{item.value}%</span>
                      </div>
                      <div className="h-1.5 bg-muted/40 rounded-full overflow-hidden">
                        <motion.div
                          className="h-full rounded-full"
                          style={{ backgroundColor: item.fill }}
                          initial={{ width: 0 }}
                          animate={{ width: `${item.value}%` }}
                          transition={{ duration: 1, delay: 0.8, ease: 'easeOut' }}
                        />
                      </div>
                    </div>
                  ))}
                  <div className="pt-1 border-t border-border/50">
                    <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                      <span>Total requests (24h)</span>
                      <span className="font-mono font-medium">2.4M</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Cost Explorer + Realtime Metrics */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <CostExplorer />
        <RealtimeMetrics />
      </div>
    </motion.div>
  )
}
