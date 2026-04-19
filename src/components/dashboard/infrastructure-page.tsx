'use client'

import { useEffect, useState, useCallback, useMemo } from 'react'
import { motion } from 'framer-motion'
import {
  Monitor,
  Database,
  HardDrive,
  SquareFunction as Lambda,
  Globe,
  Server,
  Network,
  Layers,
  DollarSign,
  MapPin,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Search,
  Thermometer,
  Plus,
  Pencil,
  Trash2,
  TrendingUp,
  TrendingDown,
} from 'lucide-react'
import { InteractiveEarthMap, type RegionData } from '@/components/interactive-earth-map'
import { PieChart, Pie, Cell, AreaChart, Area, XAxis, YAxis, CartesianGrid, Line, LineChart } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import type { ChartConfig } from '@/components/ui/chart'
import { Progress } from '@/components/ui/progress'
import { CrudDialog, FormField } from '@/components/crud-dialog'
import { useToast } from '@/hooks/use-toast'

interface Resource {
  id: string
  name: string
  type: 'EC2' | 'RDS' | 'S3' | 'Lambda' | 'CloudFront' | 'EKS' | 'ELB' | 'ElastiCache'
  instanceType: string
  region: string
  status: 'running' | 'stopped' | 'provisioning' | 'error'
  cost: number
  az?: string
  engine?: string
  utilization?: number
  cpu?: number
  memory?: number
  storage?: number
}

const fallbackResources: Resource[] = [
  { id: '1', name: 'web-server-prod-01', type: 'EC2', instanceType: 'c5.2xlarge', region: 'us-east-1', status: 'running', cost: 153.20, az: 'us-east-1a', utilization: 42 },
  { id: '2', name: 'web-server-prod-02', type: 'EC2', instanceType: 'c5.2xlarge', region: 'us-east-1', status: 'running', cost: 153.20, az: 'us-east-1b', utilization: 38 },
  { id: '3', name: 'db-primary', type: 'RDS', instanceType: 'db.r5.2xlarge', region: 'us-east-1', status: 'running', cost: 412.80, az: 'us-east-1a', engine: 'PostgreSQL 15.4', utilization: 55 },
  { id: '4', name: 'infra-assets-bucket', type: 'S3', instanceType: 'Standard', region: 'us-east-1', status: 'running', cost: 34.20, utilization: 45 },
  { id: '5', name: 'image-processor', type: 'Lambda', instanceType: '256MB', region: 'us-east-1', status: 'running', cost: 2.30, utilization: 22 },
  { id: '6', name: 'cdn-dist', type: 'CloudFront', instanceType: 'Standard', region: 'Global', status: 'running', cost: 56.40, utilization: 72 },
  { id: '7', name: 'prod-cluster', type: 'EKS', instanceType: 'm5.2xlarge (3 nodes)', region: 'us-east-1', status: 'running', cost: 348.00, utilization: 65 },
  { id: '8', name: 'api-load-balancer', type: 'ELB', instanceType: 'Application LB', region: 'us-east-1', status: 'running', cost: 22.50, utilization: 48 },
]

const typeIcons: Record<Resource['type'], React.ElementType> = {
  EC2: Monitor,
  RDS: Database,
  S3: HardDrive,
  Lambda: Lambda,
  CloudFront: Globe,
  EKS: Server,
  ELB: Network,
  ElastiCache: Layers,
}

const typeColors: Record<Resource['type'], string> = {
  EC2: 'text-sky-500 bg-sky-500/10',
  RDS: 'text-amber-500 bg-amber-500/10',
  S3: 'text-emerald-500 bg-emerald-500/10',
  Lambda: 'text-violet-500 bg-violet-500/10',
  CloudFront: 'text-orange-500 bg-orange-500/10',
  EKS: 'text-cyan-500 bg-cyan-500/10',
  ELB: 'text-teal-500 bg-teal-500/10',
  ElastiCache: 'text-rose-500 bg-rose-500/10',
}

const typeChartColors: Record<Resource['type'], string> = {
  EC2: 'hsl(199, 89%, 48%)',
  RDS: 'hsl(38, 92%, 50%)',
  S3: 'hsl(160, 84%, 39%)',
  Lambda: 'hsl(263, 70%, 50%)',
  CloudFront: 'hsl(25, 95%, 53%)',
  EKS: 'hsl(187, 85%, 53%)',
  ELB: 'hsl(173, 80%, 40%)',
  ElastiCache: 'hsl(346, 77%, 50%)',
}

const costChartConfig: ChartConfig = {
  EC2: { label: 'EC2', color: 'hsl(199, 89%, 48%)' },
  RDS: { label: 'RDS', color: 'hsl(38, 92%, 50%)' },
  S3: { label: 'S3', color: 'hsl(160, 84%, 39%)' },
  Lambda: { label: 'Lambda', color: 'hsl(263, 70%, 50%)' },
  CloudFront: { label: 'CloudFront', color: 'hsl(25, 95%, 53%)' },
  EKS: { label: 'EKS', color: 'hsl(187, 85%, 53%)' },
  ELB: { label: 'ELB', color: 'hsl(173, 80%, 40%)' },
  ElastiCache: { label: 'ElastiCache', color: 'hsl(346, 77%, 50%)' },
}

const RESOURCE_TYPES = ['EC2', 'RDS', 'S3', 'Lambda', 'CloudFront', 'EKS', 'ELB', 'ElastiCache'] as const
const AWS_REGIONS = [
  'us-east-1', 'us-east-2', 'us-west-1', 'us-west-2',
  'eu-west-1', 'eu-west-2', 'eu-central-1', 'ap-southeast-1',
  'ap-southeast-2', 'ap-northeast-1', 'sa-east-1',
]

function StatusIndicator({ status }: { status: Resource['status'] }) {
  const configs: Record<Resource['status'], { color: string; icon: React.ElementType }> = {
    running: { color: 'bg-emerald-500', icon: CheckCircle2 },
    stopped: { color: 'bg-slate-500', icon: XCircle },
    provisioning: { color: 'bg-amber-500 animate-pulse', icon: AlertTriangle },
    error: { color: 'bg-red-500', icon: XCircle },
  }
  const config = configs[status]
  return (
    <div className="flex items-center gap-1.5">
      <div className={`h-2 w-2 rounded-full ${config.color}`} />
      <span className={`text-[10px] capitalize ${status === 'running' ? 'text-emerald-500' : status === 'stopped' ? 'text-slate-400' : status === 'error' ? 'text-red-500' : 'text-amber-500'}`}>
        {status}
      </span>
    </div>
  )
}

interface ResourceCardProps {
  resource: Resource
  index: number
  onEdit: (resource: Resource) => void
  onDelete: (resource: Resource) => void
}

function ResourceCard({ resource, index, onEdit, onDelete }: ResourceCardProps) {
  const Icon = typeIcons[resource.type]
  const iconColor = typeColors[resource.type]

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.03 }}
    >
      <Card className="group border-border/50 bg-card/50 backdrop-blur-sm hover:border-border/80 transition-all card-hover-transition">
        <CardContent className="p-4">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${iconColor}`}>
                <Icon className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold font-mono">{resource.name}</h3>
                <p className="text-[10px] text-muted-foreground">{resource.instanceType}</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <StatusIndicator status={resource.status} />
              <div className="card-actions-hidden flex items-center gap-0.5 ml-1">
                <button
                  onClick={() => onEdit(resource)}
                  className="p-1.5 rounded-md bg-muted/60 hover:bg-muted text-muted-foreground hover:text-foreground transition-all"
                  aria-label="Edit resource"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => onDelete(resource)}
                  className="p-1.5 rounded-md bg-muted/60 hover:bg-red-500/15 text-muted-foreground hover:text-red-500 transition-all"
                  aria-label="Delete resource"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {resource.utilization !== undefined && resource.status === 'running' && (
            <div className="mb-3">
              <div className="flex items-center justify-between text-[10px] text-muted-foreground mb-1">
                <span>Utilization</span>
                <span className="font-mono">{resource.utilization}%</span>
              </div>
              <Progress value={resource.utilization} className={`h-1.5 ${
                resource.utilization >= 80 ? '[&>[data-slot=progress-indicator]]:bg-red-500' :
                resource.utilization >= 60 ? '[&>[data-slot=progress-indicator]]:bg-amber-500' :
                '[&>[data-slot=progress-indicator]]:bg-emerald-500'
              }`} />
            </div>
          )}

          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-1 text-muted-foreground">
              <MapPin className="h-3 w-3" />
              <span className="text-[10px] font-mono">{resource.region}</span>
            </div>
            <div className="flex items-center gap-1 font-mono font-medium">
              <DollarSign className="h-3 w-3 text-muted-foreground" />
              <span>${resource.cost.toFixed(2)}</span>
              <span className="text-muted-foreground text-[10px]">/mo</span>
            </div>
          </div>
          {resource.engine && (
            <p className="text-[10px] text-muted-foreground mt-2">{resource.engine}</p>
          )}
        </CardContent>
      </Card>
    </motion.div>
  )
}

function RegionMapView({ resources }: { resources: Resource[] }) {
  const regionData = useMemo(() => {
    const groups: Record<string, { count: number; cost: number; types: Set<string>; running: number }> = {}
    for (const r of resources) {
      if (!groups[r.region]) groups[r.region] = { count: 0, cost: 0, types: new Set(), running: 0 }
      groups[r.region].count++
      groups[r.region].cost += r.cost
      groups[r.region].types.add(r.type)
      if (r.status === 'running') groups[r.region].running++
    }
    return Object.entries(groups)
      .map(([region, data]) => ({ region, ...data, types: Array.from(data.types) }))
      .sort((a, b) => b.cost - a.cost)
  }, [resources])

  // Map infrastructure resource regions to the InteractiveEarthMap format
  const regionGeoData: Record<string, { lat: number; lng: number; label: string }> = {
    'us-east-1': { lat: 37.5, lng: -79.4, label: 'N. Virginia' },
    'us-east-2': { lat: 40, lng: -82.9, label: 'Ohio' },
    'us-west-1': { lat: 38.9, lng: -122.3, label: 'N. California' },
    'us-west-2': { lat: 45.5, lng: -122.7, label: 'Oregon' },
    'eu-west-1': { lat: 53.3, lng: -6.3, label: 'Ireland' },
    'eu-west-2': { lat: 51.5, lng: -0.1, label: 'London' },
    'eu-central-1': { lat: 50.1, lng: 8.7, label: 'Frankfurt' },
    'ap-southeast-1': { lat: 1.3, lng: 103.8, label: 'Singapore' },
    'ap-southeast-2': { lat: -33.9, lng: 151.2, label: 'Sydney' },
    'ap-northeast-1': { lat: 35.7, lng: 139.7, label: 'Tokyo' },
    'ap-south-1': { lat: 19.1, lng: 72.9, label: 'Mumbai' },
    'sa-east-1': { lat: -23.5, lng: -46.6, label: 'São Paulo' },
    'Global': { lat: 20, lng: 0, label: 'Global (CloudFront)' },
  }

  const mapRegions: RegionData[] = useMemo(() => {
    return regionData.map(rd => {
      const geo = regionGeoData[rd.region] || { lat: 0, lng: 0, label: rd.region }
      return {
        name: rd.region,
        label: geo.label,
        status: rd.running > 0 ? 'active' as const : 'standby' as const,
        instances: rd.count,
        load: Math.min(100, Math.round((rd.running / Math.max(1, rd.count)) * 100)),
        cost: Math.round(rd.cost),
        lat: geo.lat,
        lng: geo.lng,
      }
    })
  }, [regionData])

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-sm font-semibold">AWS Region Map</CardTitle>
            <CardDescription className="text-xs">Resource distribution across regions</CardDescription>
          </div>
          <Globe className="h-4 w-4 text-muted-foreground" />
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="rounded-lg border border-border/30 overflow-hidden">
          <InteractiveEarthMap regions={mapRegions} showLegend={true} />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-3">
          {regionData.map((rd) => {
            const geo = regionGeoData[rd.region]
            return (
              <div key={rd.region} className="flex items-center justify-between rounded-md bg-muted/30 px-2.5 py-2">
                <div className="flex items-center gap-2">
                  <div className={`h-2 w-2 rounded-full ${rd.running > 0 ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                  <div>
                    <p className="text-[11px] font-mono font-medium">{rd.region}</p>
                    <p className="text-[9px] text-muted-foreground">{geo?.label || ''} · {rd.count} resources</p>
                  </div>
                </div>
                <span className="text-xs font-mono font-medium">${rd.cost.toFixed(0)}</span>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}

function ResourceHeatmap({ resources }: { resources: Resource[] }) {
  const heatmapData = useMemo(() => {
    return resources
      .filter(r => r.status === 'running' && r.utilization !== undefined)
      .sort((a, b) => (b.utilization || 0) - (a.utilization || 0))
      .slice(0, 12)
  }, [resources])

  const getHeatColor = (value: number | undefined) => {
    if (!value || value === 0) return 'heatmap-low opacity-40'
    if (value < 25) return 'heatmap-low'
    if (value < 50) return 'heatmap-med-low'
    if (value < 70) return 'heatmap-med'
    if (value < 85) return 'heatmap-med-high'
    return 'heatmap-high'
  }

  const getHeatTextColor = (value: number | undefined) => {
    if (!value || value === 0) return 'text-muted-foreground'
    if (value < 70) return 'text-foreground'
    if (value < 85) return 'text-amber-700 dark:text-amber-200'
    return 'text-red-700 dark:text-red-200'
  }

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-sm font-semibold">Resource Utilization</CardTitle>
            <CardDescription className="text-xs">Top resources by utilization</CardDescription>
          </div>
          <Thermometer className="h-4 w-4 text-muted-foreground" />
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
          {heatmapData.map((resource) => (
            <div
              key={resource.id}
              className={`heatmap-cell rounded-lg p-2.5 text-center ${getHeatColor(resource.utilization)} cursor-pointer border border-border/20 dark:border-white/5 transition-all`}
            >
              <p className="text-[10px] font-mono font-medium truncate">{resource.name.split('-').slice(0, 2).join('-')}</p>
              <p className={`text-lg font-bold font-mono ${getHeatTextColor(resource.utilization)}`}>
                {resource.utilization}%
              </p>
              <p className="text-[9px] text-muted-foreground">{resource.type}</p>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-center gap-2 mt-3">
          <span className="text-[9px] text-muted-foreground">Low</span>
          <div className="flex gap-0.5">
            <div className="h-2 w-4 rounded-sm heatmap-low" />
            <div className="h-2 w-4 rounded-sm heatmap-med-low" />
            <div className="h-2 w-4 rounded-sm heatmap-med" />
            <div className="h-2 w-4 rounded-sm heatmap-med-high" />
            <div className="h-2 w-4 rounded-sm heatmap-high" />
          </div>
          <span className="text-[9px] text-muted-foreground">High</span>
        </div>
      </CardContent>
    </Card>
  )
}

interface ResourceFormData {
  name: string
  type: string
  region: string
  instanceType: string
  status: string
  cpu: string
  memory: string
  storage: string
  cost: string
}

const defaultResourceForm: ResourceFormData = {
  name: '',
  type: 'EC2',
  region: 'us-east-1',
  instanceType: '',
  status: 'running',
  cpu: '',
  memory: '',
  storage: '',
  cost: '',
}

// ─── Cost Forecast Chart ──────────────────────────────
const forecastConfig: ChartConfig = {
  projected: { label: 'Forecast', color: 'hsl(160, 84%, 39%)' },
  actual: { label: 'Actual', color: 'hsl(199, 89%, 48%)' },
}

function generateForecastData(currentCost: number) {
  const now = new Date()
  const months = []
  const projected = []
  const actual = []
  let prevCost = currentCost * 1.08

  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const label = d.toLocaleDateString('en-US', { month: 'short' })
    months.push(label)
    if (i === 0) {
      actual.push(Math.round(currentCost))
      projected.push(Math.round(currentCost * 1.03))
    } else {
      const variation = 0.92 + Math.random() * 0.16
      const cost = Math.round(prevCost * variation)
      actual.push(cost)
      projected.push(Math.round(cost * (1.01 + Math.random() * 0.06)))
      prevCost = cost
    }
  }

  return months.map((month, i) => ({
    month,
    projected: projected[i],
    actual: actual[i],
  }))
}

function CostForecastChart({ totalCost }: { totalCost: number }) {
  const data = generateForecastData(totalCost)
  const latest = data[data.length - 1]
  const variance = ((latest.actual - latest.projected) / latest.projected * 100).toFixed(1)
  const isUnder = Number(variance) <= 0

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <div>
          <p className="text-[10px] text-muted-foreground">This Month&apos;s Forecast</p>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-lg font-bold font-mono">${latest.actual.toLocaleString()}</span>
            <span className={`text-[10px] font-medium ${isUnder ? 'text-emerald-500' : 'text-red-500'}`}>
              {isUnder ? '↓' : '↑'} {Math.abs(Number(variance))}% {isUnder ? 'under' : 'over'} budget
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <div className="h-2 w-4 rounded-sm bg-emerald-500/60" />
            <span className="text-[9px] text-muted-foreground">Forecast</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="h-2 w-4 rounded-sm bg-sky-500" />
            <span className="text-[9px] text-muted-foreground">Actual</span>
          </div>
        </div>
      </div>
      <ChartContainer config={forecastConfig} className="h-[200px] w-full">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="forecastGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity={0.15} />
              <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="actualGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0ea5e9" stopOpacity={0.2} />
              <stop offset="100%" stopColor="#0ea5e9" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="oklch(1 0 0 / 5%)" />
          <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 10 }} stroke="oklch(0.5 0 0)" />
          <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 10 }} stroke="oklch(0.5 0 0)" tickFormatter={(v: number) => `$${(v / 1000).toFixed(0)}k`} />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Area type="monotone" dataKey="projected" stroke="#10b981" strokeWidth={2} strokeDasharray="5 3" fill="url(#forecastGrad)" dot={false} animationDuration={1200} />
          <Area type="monotone" dataKey="actual" stroke="#0ea5e9" strokeWidth={2} fill="url(#actualGrad)" dot={false} animationDuration={1200} />
        </AreaChart>
      </ChartContainer>
    </div>
  )
}

// ─── Cost Trend Explorer ──────────────────────────────
const costTrendConfig: ChartConfig = {
  cost: { label: 'Monthly Cost', color: 'hsl(160, 84%, 39%)' },
}

function generateCostTrendData(currentCost: number) {
  const now = new Date()
  const data = []
  let prev = currentCost * (0.85 + Math.random() * 0.1)
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const label = d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
    const cost = i === 0 ? currentCost : Math.round(prev * (0.95 + Math.random() * 0.1))
    data.push({ month: label, cost })
    prev = cost
  }
  return data
}

function CostTrendExplorer({ totalCost }: { totalCost: number }) {
  const data = useMemo(() => generateCostTrendData(totalCost), [totalCost])
  const current = data[data.length - 1]?.cost ?? 0
  const previous = data[data.length - 2]?.cost ?? 0
  const trendPct = previous > 0 ? ((current - previous) / previous * 100).toFixed(1) : '0'
  const isUp = Number(trendPct) > 0

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div>
            <p className="text-[10px] text-muted-foreground">Total Monthly Cost</p>
            <p className="text-xl font-bold font-mono">${current.toLocaleString()}</p>
          </div>
          <div className={`flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium ${isUp ? 'bg-red-500/10 text-red-500' : 'bg-emerald-500/10 text-emerald-500'}`}>
            {isUp ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
            {Math.abs(Number(trendPct))}%
          </div>
        </div>
        <p className="text-[10px] text-muted-foreground">vs last month</p>
      </div>
      <ChartContainer config={costTrendConfig} className="h-[180px] w-full">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="costTrendGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#14b8a6" stopOpacity={0.3} />
              <stop offset="50%" stopColor="#10b981" stopOpacity={0.15} />
              <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="oklch(1 0 0 / 5%)" />
          <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 10 }} stroke="oklch(0.5 0 0)" />
          <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 10 }} stroke="oklch(0.5 0 0)" tickFormatter={(v: number) => `$${(v / 1000).toFixed(1)}k`} />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Area type="monotone" dataKey="cost" stroke="#14b8a6" strokeWidth={2} fill="url(#costTrendGrad)" dot={{ r: 3, fill: '#14b8a6', strokeWidth: 2, stroke: 'hsl(var(--background))' }} animationDuration={1200} />
        </AreaChart>
      </ChartContainer>
    </div>
  )
}

export function InfrastructurePage() {
  const [resources, setResources] = useState<Resource[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<Resource['type'] | 'all'>('all')

  // CRUD state
  const [crudOpen, setCrudOpen] = useState(false)
  const [crudMode, setCrudMode] = useState<'create' | 'edit' | 'delete'>('create')
  const [selectedResource, setSelectedResource] = useState<Resource | null>(null)
  const [formData, setFormData] = useState<ResourceFormData>(defaultResourceForm)
  const { toast } = useToast()

  const fetchResources = useCallback(async () => {
    try {
      const res = await fetch('/api/infrastructure')
      if (res.ok) {
        const json = await res.json()
        const withUtil = json.map((r: Resource) => ({
          ...r,
          utilization: r.utilization ?? Math.floor(Math.random() * 80 + 10),
        }))
        setResources(withUtil)
      } else {
        setResources(fallbackResources)
      }
    } catch {
      setResources(fallbackResources)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchResources()
  }, [fetchResources])

  const filteredResources = useMemo(() => {
    return resources.filter((r) => {
      const matchesType = typeFilter === 'all' || r.type === typeFilter
      const matchesSearch = search === '' ||
        r.name.toLowerCase().includes(search.toLowerCase()) ||
        r.type.toLowerCase().includes(search.toLowerCase()) ||
        r.region.toLowerCase().includes(search.toLowerCase())
      return matchesType && matchesSearch
    })
  }, [resources, typeFilter, search])

  const totalCost = useMemo(() => resources.reduce((sum, r) => sum + r.cost, 0), [resources])

  const costBreakdown = useMemo(() => {
    const groups: Record<string, number> = {}
    for (const r of resources) {
      if (!groups[r.type]) groups[r.type] = 0
      groups[r.type] += r.cost
    }
    return Object.entries(groups)
      .map(([type, cost]) => ({
        type,
        cost: Math.round(cost * 100) / 100,
        percentage: totalCost > 0 ? Math.round((cost / totalCost) * 1000) / 10 : 0,
        fill: typeChartColors[type as Resource['type']] || '#888',
      }))
      .sort((a, b) => b.cost - a.cost)
  }, [resources, totalCost])

  const groupedResources = useMemo(() => {
    const groups: Record<string, Resource[]> = {}
    for (const r of filteredResources) {
      if (!groups[r.type]) groups[r.type] = []
      groups[r.type].push(r)
    }
    return groups
  }, [filteredResources])

  const handleAdd = () => {
    setFormData(defaultResourceForm)
    setSelectedResource(null)
    setCrudMode('create')
    setCrudOpen(true)
  }

  const handleEdit = (resource: Resource) => {
    setSelectedResource(resource)
    setFormData({
      name: resource.name,
      type: resource.type,
      region: resource.region,
      instanceType: resource.instanceType,
      status: resource.status,
      cpu: String(resource.cpu ?? ''),
      memory: String(resource.memory ?? ''),
      storage: String(resource.storage ?? ''),
      cost: String(resource.cost),
    })
    setCrudMode('edit')
    setCrudOpen(true)
  }

  const handleDelete = (resource: Resource) => {
    setSelectedResource(resource)
    setCrudMode('delete')
    setCrudOpen(true)
  }

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      toast({ title: 'Validation Error', description: 'Resource name is required', variant: 'destructive' })
      return
    }

    try {
      const payload = {
        ...formData,
        cpu: formData.cpu ? parseFloat(formData.cpu) : 0,
        memory: formData.memory ? parseFloat(formData.memory) : 0,
        storage: formData.storage ? parseFloat(formData.storage) : 0,
        cost: formData.cost ? parseFloat(formData.cost) : 0,
      }

      if (crudMode === 'create') {
        const res = await fetch('/api/infrastructure', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
        if (!res.ok) throw new Error('Failed to create resource')
        toast({ title: 'Resource Created', description: `${formData.name} has been created` })
      } else if (crudMode === 'edit' && selectedResource) {
        const res = await fetch(`/api/infrastructure?id=${selectedResource.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
        if (!res.ok) throw new Error('Failed to update resource')
        toast({ title: 'Resource Updated', description: `${formData.name} has been updated` })
      }
      setCrudOpen(false)
      fetchResources()
    } catch {
      toast({ title: 'Error', description: `Failed to ${crudMode} resource`, variant: 'destructive' })
    }
  }

  const handleDeleteConfirm = async () => {
    if (!selectedResource) return
    try {
      const res = await fetch(`/api/infrastructure?id=${selectedResource.id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to delete')
      toast({ title: 'Resource Deleted', description: `${selectedResource.name} has been removed` })
      setCrudOpen(false)
      fetchResources()
    } catch {
      toast({ title: 'Error', description: 'Failed to delete resource', variant: 'destructive' })
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <Skeleton className="h-8 w-48 mb-1" />
          <Skeleton className="h-4 w-72" />
        </div>
        <Skeleton className="h-20 rounded-xl" />
        <div className="flex gap-2">
          {Array.from({ length: 9 }).map((_, i) => (
            <Skeleton key={i} className="h-8 w-20 rounded-lg" />
          ))}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-36 rounded-xl" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="space-y-6 page-accent-infrastructure mesh-gradient-teal"
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-animated-gradient">Infrastructure</h1>
          <p className="text-sm text-muted-foreground mt-1">
            AWS resources and cost overview
          </p>
        </div>
        <Button size="sm" onClick={handleAdd} className="gap-1.5">
          <Plus className="h-4 w-4" />
          Add Resource
        </Button>
      </div>

      {/* Cost Summary */}
      <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
        <CardContent className="p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Total Monthly Cost</p>
              <p className="text-3xl font-bold font-mono mt-1">
                ${totalCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            </div>
            <div className="flex flex-wrap gap-4">
              <div className="text-center">
                <p className="text-lg font-bold font-mono">{resources.length}</p>
                <p className="text-[10px] text-muted-foreground">Resources</p>
              </div>
              <Separator orientation="vertical" className="h-10" />
              <div className="text-center">
                <p className="text-lg font-bold font-mono">{new Set(resources.map(r => r.region)).size}</p>
                <p className="text-[10px] text-muted-foreground">Regions</p>
              </div>
              <Separator orientation="vertical" className="h-10" />
              <div className="text-center">
                <p className="text-lg font-bold font-mono">{new Set(resources.map(r => r.type)).size}</p>
                <p className="text-[10px] text-muted-foreground">Types</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Region Map + Resource Heatmap */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
        >
          <RegionMapView resources={resources} />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <ResourceHeatmap resources={resources} />
        </motion.div>
      </div>

      {/* Enhanced Cost Breakdown Donut Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.25 }}
      >
        <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Cost Breakdown by Type</CardTitle>
            <CardDescription className="text-[11px]">Monthly spend distribution across resource types</CardDescription>
          </CardHeader>
          <CardContent className="p-5 pt-0">
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <div className="relative flex-shrink-0 group">
                <ChartContainer config={costChartConfig} className="h-[220px] w-[220px] [&_.recharts-pie-label-text]:fill-foreground">
                  <PieChart>
                    <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                    <Pie
                      data={costBreakdown}
                      dataKey="cost"
                      nameKey="type"
                      cx="50%"
                      cy="50%"
                      innerRadius="60%"
                      outerRadius="85%"
                      paddingAngle={2}
                      strokeWidth={1}
                      stroke="hsl(var(--background))"
                    >
                      {costBreakdown.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={entry.fill}
                          className="transition-opacity duration-200 hover:opacity-80 cursor-pointer"
                        />
                      ))}
                    </Pie>
                  </PieChart>
                </ChartContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Total</p>
                  <p className="text-lg font-bold font-mono">
                    ${totalCost.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                  </p>
                  <p className="text-[9px] text-muted-foreground">/month</p>
                </div>
              </div>
              <div className="flex-1 w-full">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {costBreakdown.map((item) => {
                    const Icon = typeIcons[item.type as Resource['type']]
                    return (
                      <div
                        key={item.type}
                        className="flex items-center gap-3 rounded-lg p-2 hover:bg-muted/30 transition-colors cursor-pointer group/legend"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <div
                            className="h-3 w-3 rounded-sm shrink-0 transition-transform group-hover/legend:scale-110"
                            style={{ backgroundColor: item.fill }}
                          />
                          <Icon className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                          <span className="text-xs font-medium truncate">{item.type}</span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0 ml-auto">
                          <span className="text-[10px] text-muted-foreground font-mono">{item.percentage}%</span>
                          <span className="text-xs font-mono font-medium">${item.cost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Cost Forecast Widget */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-sm font-semibold">Cost Forecast</CardTitle>
                <CardDescription className="text-xs">Projected vs actual monthly spend</CardDescription>
              </div>
              <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                6-month trend
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <CostForecastChart totalCost={totalCost} />
          </CardContent>
        </Card>
      </motion.div>

      {/* Cost Trend Explorer */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.35 }}
      >
        <div className="glass-card border border-border/50 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold mesh-gradient-teal inline-block rounded px-1 -ml-1">Cost Trend</h2>
              <p className="text-[11px] text-muted-foreground mt-0.5">Monthly infrastructure spend · Last 6 months</p>
            </div>
            <Badge variant="outline" className="text-[10px] px-1.5 py-0">Explorer</Badge>
          </div>
          <CostTrendExplorer totalCost={totalCost} />
        </div>
      </motion.div>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search resources..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-9 text-xs"
          />
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {(['all', 'EC2', 'RDS', 'S3', 'Lambda', 'CloudFront', 'EKS', 'ELB', 'ElastiCache'] as const).map((type) => (
            <button
              key={type}
              onClick={() => setTypeFilter(type)}
              className={`px-2.5 py-1.5 rounded-md text-[10px] font-medium transition-all duration-200 ${
                typeFilter === type
                  ? 'bg-primary/15 text-primary border border-primary/30 shadow-sm shadow-primary/10'
                  : 'bg-muted/50 text-muted-foreground hover:bg-muted border border-transparent'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Resource Groups */}
      {Object.entries(groupedResources).map(([type, res]) => (
        <div key={type} className="space-y-3">
          <div className="flex items-center gap-2">
            <div className={`flex h-6 w-6 items-center justify-center rounded-md ${typeColors[type as Resource['type']]}`}>
              {(() => {
                const Icon = typeIcons[type as Resource['type']]
                return <Icon className="h-3.5 w-3.5" />
              })()}
            </div>
            <h2 className="text-sm font-semibold">{type}</h2>
            <Badge variant="outline" className="text-[10px] px-1.5 py-0">
              {res.length}
            </Badge>
            <span className="text-[10px] text-muted-foreground font-mono">
              ${res.reduce((s, r) => s + r.cost, 0).toFixed(2)}/mo
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {res.map((r, i) => (
              <ResourceCard key={r.id} resource={r} index={i} onEdit={handleEdit} onDelete={handleDelete} />
            ))}
          </div>
        </div>
      ))}

      {filteredResources.length === 0 && (
        <div className="text-center py-12">
          <p className="text-sm text-muted-foreground">No resources matching your search</p>
        </div>
      )}

      {/* CRUD Dialog */}
      <CrudDialog
        open={crudOpen}
        onOpenChange={setCrudOpen}
        title="Resource"
        mode={crudMode}
        onSubmit={handleSubmit}
        onDelete={handleDeleteConfirm}
      >
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Resource Name" required>
            <Input
              value={formData.name}
              onChange={(e) => setFormData((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g. web-server-prod-01"
              className="h-8 text-xs"
            />
          </FormField>
          <FormField label="Type">
            <Select value={formData.type} onValueChange={(v) => setFormData((f) => ({ ...f, type: v }))}>
              <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                {RESOURCE_TYPES.map((t) => (
                  <SelectItem key={t} value={t}>{t}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>
          <FormField label="Region">
            <Select value={formData.region} onValueChange={(v) => setFormData((f) => ({ ...f, region: v }))}>
              <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                {AWS_REGIONS.map((r) => (
                  <SelectItem key={r} value={r}>{r}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>
          <FormField label="Instance Type">
            <Input
              value={formData.instanceType}
              onChange={(e) => setFormData((f) => ({ ...f, instanceType: e.target.value }))}
              placeholder="c5.2xlarge"
              className="h-8 text-xs"
            />
          </FormField>
          <FormField label="Status">
            <Select value={formData.status} onValueChange={(v) => setFormData((f) => ({ ...f, status: v }))}>
              <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="running">Running</SelectItem>
                <SelectItem value="stopped">Stopped</SelectItem>
                <SelectItem value="provisioning">Provisioning</SelectItem>
                <SelectItem value="error">Error</SelectItem>
              </SelectContent>
            </Select>
          </FormField>
          <FormField label="Cost ($/month)">
            <Input
              value={formData.cost}
              onChange={(e) => setFormData((f) => ({ ...f, cost: e.target.value }))}
              placeholder="0.00"
              className="h-8 text-xs"
              type="number"
              step="0.01"
            />
          </FormField>
          <FormField label="CPU (cores)">
            <Input
              value={formData.cpu}
              onChange={(e) => setFormData((f) => ({ ...f, cpu: e.target.value }))}
              placeholder="4"
              className="h-8 text-xs"
              type="number"
            />
          </FormField>
          <FormField label="Memory (GB)">
            <Input
              value={formData.memory}
              onChange={(e) => setFormData((f) => ({ ...f, memory: e.target.value }))}
              placeholder="16"
              className="h-8 text-xs"
              type="number"
            />
          </FormField>
          <FormField label="Storage (GB)" className="col-span-2">
            <Input
              value={formData.storage}
              onChange={(e) => setFormData((f) => ({ ...f, storage: e.target.value }))}
              placeholder="100"
              className="h-8 text-xs"
              type="number"
            />
          </FormField>
        </div>
      </CrudDialog>
    </motion.div>
  )
}
