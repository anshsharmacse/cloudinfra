'use client'

import { useEffect, useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Wrench,
  Cpu,
  HardDrive,
  Globe,
  Server,
  Activity,
  Clock,
  Terminal,
  Settings,
} from 'lucide-react'
import { Area, AreaChart, XAxis, YAxis, CartesianGrid } from 'recharts'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import { useAppStore } from '@/lib/store'
import { motion } from 'framer-motion'

interface ServiceDetail {
  id: string
  name: string
  status: 'healthy' | 'degraded' | 'down' | 'maintenance'
  cpu: number
  memory: number
  latency: number
  requestsPerSec: number
  errorRate: number
  uptime: string
  version: string
  region: string
  instances: number
  lastDeploy: string
  disk?: number
  networkIn?: number
  networkOut?: number
}

const requestConfig: ChartConfig = {
  requests: { label: 'Req/sec', color: 'oklch(0.65 0.19 160)' },
}

const errorChartConfig: ChartConfig = {
  errors: { label: 'Error Rate %', color: 'oklch(0.65 0.22 25)' },
}

function generateTimeSeriesData(points: number, baseValue: number, variance: number) {
  const now = new Date()
  return Array.from({ length: points }, (_, i) => {
    const time = new Date(now.getTime() - (points - 1 - i) * 60000 * 5)
    const label = `${time.getHours().toString().padStart(2, '0')}:${time.getMinutes().toString().padStart(2, '0')}`
    return {
      time: label,
      value: Math.max(0, baseValue + (Math.random() - 0.5) * variance),
    }
  })
}

function StatusIcon({ status }: { status: ServiceDetail['status'] }) {
  switch (status) {
    case 'healthy':
      return <CheckCircle2 className="h-5 w-5 text-emerald-500" />
    case 'degraded':
      return <AlertTriangle className="h-5 w-5 text-amber-500" />
    case 'down':
      return <XCircle className="h-5 w-5 text-red-500" />
    case 'maintenance':
      return <Wrench className="h-5 w-5 text-slate-400" />
  }
}

function StatusBadge({ status }: { status: ServiceDetail['status'] }) {
  const styles: Record<ServiceDetail['status'], string> = {
    healthy: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    degraded: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
    down: 'bg-red-500/10 text-red-500 border-red-500/20',
    maintenance: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
  }
  return (
    <Badge variant="outline" className={`text-[10px] font-medium ${styles[status]}`}>
      {status}
    </Badge>
  )
}

function getProgressColor(value: number) {
  if (value >= 80) return '[&>[data-slot=progress-indicator]]:bg-red-500'
  if (value >= 60) return '[&>[data-slot=progress-indicator]]:bg-amber-500'
  return '[&>[data-slot=progress-indicator]]:bg-emerald-500'
}

const instanceNames = ['prod-01', 'prod-02', 'prod-03', 'prod-04']

export function ServiceDetailModal() {
  const { selectedServiceId, setSelectedServiceId } = useAppStore()
  const [service, setService] = useState<ServiceDetail | null>(null)

  useEffect(() => {
    if (!selectedServiceId) return
    let cancelled = false
    const fetchServiceDetail = async () => {
      try {
        const res = await fetch('/api/services')
        if (res.ok && !cancelled) {
          const services = await res.json()
          const found = services.find((s: ServiceDetail) => s.id === selectedServiceId)
          if (found && !cancelled) {
            setService({
              ...found,
              disk: found.disk ?? Math.round(40 + Math.random() * 40),
              networkIn: found.networkIn ?? Math.round(20 + Math.random() * 80),
              networkOut: found.networkOut ?? Math.round(10 + Math.random() * 60),
            })
          }
        }
      } catch {
        // fallback
      }
    }
    fetchServiceDetail()
    return () => { cancelled = true }
  }, [selectedServiceId])

  const open = !!selectedServiceId

  if (!service) return null

  const requestData = generateTimeSeriesData(24, service.requestsPerSec, service.requestsPerSec * 0.3)
  const errorData = generateTimeSeriesData(24, service.errorRate, service.errorRate * 2)

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) setSelectedServiceId(null) }}>
      <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <StatusIcon status={service.status} />
            <div>
              <DialogTitle className="text-lg font-mono">{service.name}</DialogTitle>
              <DialogDescription className="text-xs mt-1">
                {service.version} &middot; {service.region} &middot; Last deployed {service.lastDeploy}
              </DialogDescription>
            </div>
            <StatusBadge status={service.status} className="ml-auto" />
          </div>
        </DialogHeader>

        <Tabs defaultValue="metrics" className="mt-2">
          <TabsList>
            <TabsTrigger value="metrics" className="text-xs gap-1.5">
              <Activity className="h-3 w-3" />
              Metrics
            </TabsTrigger>
            <TabsTrigger value="graphs" className="text-xs gap-1.5">
              <Globe className="h-3 w-3" />
              Graphs
            </TabsTrigger>
            <TabsTrigger value="instances" className="text-xs gap-1.5">
              <Server className="h-3 w-3" />
              Instances
            </TabsTrigger>
            <TabsTrigger value="logs" className="text-xs gap-1.5">
              <Terminal className="h-3 w-3" />
              Logs
            </TabsTrigger>
            <TabsTrigger value="config" className="text-xs gap-1.5">
              <Settings className="h-3 w-3" />
              Config
            </TabsTrigger>
          </TabsList>

          <TabsContent value="metrics" className="space-y-4 mt-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <MetricCard
                label="CPU Usage"
                value={service.cpu}
                unit="%"
                icon={Cpu}
                color={service.cpu >= 80 ? 'text-red-500' : service.cpu >= 60 ? 'text-amber-500' : 'text-emerald-500'}
              />
              <MetricCard
                label="Memory"
                value={service.memory}
                unit="%"
                icon={HardDrive}
                color={service.memory >= 80 ? 'text-red-500' : service.memory >= 60 ? 'text-amber-500' : 'text-emerald-500'}
              />
              <MetricCard
                label="Disk"
                value={service.disk ?? 45}
                unit="%"
                icon={HardDrive}
                color="text-sky-500"
              />
              <MetricCard
                label="Latency"
                value={service.latency}
                unit="ms"
                icon={Globe}
                color={service.latency >= 100 ? 'text-red-500' : service.latency >= 50 ? 'text-amber-500' : 'text-emerald-500'}
              />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <MetricCard
                label="Request Rate"
                value={service.requestsPerSec}
                unit="/sec"
                icon={Activity}
                color="text-emerald-500"
              />
              <MetricCard
                label="Error Rate"
                value={service.errorRate}
                unit="%"
                icon={AlertTriangle}
                color={service.errorRate > 1 ? 'text-red-500' : service.errorRate > 0.1 ? 'text-amber-500' : 'text-emerald-500'}
              />
              <MetricCard
                label="Uptime"
                value={parseFloat(service.uptime)}
                unit="%"
                icon={CheckCircle2}
                color="text-emerald-500"
              />
            </div>
          </TabsContent>

          <TabsContent value="graphs" className="space-y-4 mt-4">
            <Card className="border-border/50">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold">Request Rate (req/sec)</CardTitle>
              </CardHeader>
              <CardContent>
                <ChartContainer config={requestConfig} className="h-[200px] w-full">
                  <AreaChart data={requestData}>
                    <defs>
                      <linearGradient id="fillReqRate" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="oklch(0.65 0.19 160)" stopOpacity={0.3} />
                        <stop offset="100%" stopColor="oklch(0.65 0.19 160)" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="oklch(1 0 0 / 5%)" />
                    <XAxis dataKey="time" tickLine={false} axisLine={false} tick={{ fontSize: 10 }} stroke="oklch(0.5 0 0)" />
                    <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 10 }} stroke="oklch(0.5 0 0)" />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Area type="monotone" dataKey="value" stroke="oklch(0.65 0.19 160)" fill="url(#fillReqRate)" strokeWidth={2} />
                  </AreaChart>
                </ChartContainer>
              </CardContent>
            </Card>
            <Card className="border-border/50">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold">Error Rate (%)</CardTitle>
              </CardHeader>
              <CardContent>
                <ChartContainer config={errorChartConfig} className="h-[200px] w-full">
                  <AreaChart data={errorData}>
                    <defs>
                      <linearGradient id="fillErrRate" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="oklch(0.65 0.22 25)" stopOpacity={0.3} />
                        <stop offset="100%" stopColor="oklch(0.65 0.22 25)" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="oklch(1 0 0 / 5%)" />
                    <XAxis dataKey="time" tickLine={false} axisLine={false} tick={{ fontSize: 10 }} stroke="oklch(0.5 0 0)" />
                    <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 10 }} stroke="oklch(0.5 0 0)" tickFormatter={(v: number) => `${v.toFixed(1)}%`} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Area type="monotone" dataKey="value" stroke="oklch(0.65 0.22 25)" fill="url(#fillErrRate)" strokeWidth={2} />
                  </AreaChart>
                </ChartContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="instances" className="mt-4">
            <Card className="border-border/50">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-semibold">Active Instances</CardTitle>
                  <Badge variant="outline" className="text-xs">{service.instances} running</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {Array.from({ length: Math.max(service.instances, 0) }).map((_, i) => {
                    const cpuVal = Math.round(service.cpu + (Math.random() - 0.5) * 20)
                    const memVal = Math.round(service.memory + (Math.random() - 0.5) * 15)
                    return (
                      <div key={i} className="flex items-center justify-between p-3 rounded-lg border border-border/50 bg-muted/20">
                        <div className="flex items-center gap-3">
                          <Server className="h-4 w-4 text-emerald-500" />
                          <div>
                            <p className="text-xs font-mono font-medium">{instanceNames[i]}</p>
                            <p className="text-[10px] text-muted-foreground">{service.region}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <p className="text-[10px] text-muted-foreground">CPU</p>
                            <p className="text-xs font-mono">{Math.max(0, Math.min(100, cpuVal))}%</p>
                          </div>
                          <div className="text-right">
                            <p className="text-[10px] text-muted-foreground">Mem</p>
                            <p className="text-xs font-mono">{Math.max(0, Math.min(100, memVal))}%</p>
                          </div>
                          <div className="h-2 w-2 rounded-full bg-emerald-500" />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="logs" className="mt-4">
            <Card className="border-border/50">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <Terminal className="h-4 w-4 text-muted-foreground" />
                  <CardTitle className="text-sm font-semibold">Recent Logs</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="max-h-[300px] overflow-y-auto rounded-lg border border-border/50 bg-background/50 p-3 space-y-2">
                  {[
                    { level: 'INFO', msg: 'Health check passed' },
                    { level: 'INFO', msg: 'Request processed in 12ms' },
                    { level: 'WARN', msg: 'Connection pool at 75% capacity' },
                    { level: 'INFO', msg: 'Cache hit ratio: 94.2%' },
                    { level: 'ERROR', msg: 'Timeout connecting to upstream service' },
                    { level: 'INFO', msg: 'Auto-scale triggered: 2 → 3 instances' },
                    { level: 'DEBUG', msg: 'gRPC request routed to pool-1' },
                    { level: 'INFO', msg: 'JWT token validated successfully' },
                  ].map((log, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.05 }}
                      className="flex items-start gap-2 text-[11px] font-mono"
                    >
                      <span className={`font-bold shrink-0 w-12 ${log.level === 'ERROR' ? 'text-red-400' : log.level === 'WARN' ? 'text-amber-400' : 'text-sky-400'}`}>
                        [{log.level}]
                      </span>
                      <span className="text-muted-foreground shrink-0">
                        {new Date(Date.now() - i * 30000).toISOString().replace('T', ' ').slice(0, 19)}
                      </span>
                      <span className="text-foreground">{log.msg}</span>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="config" className="mt-4">
            <Card className="border-border/50">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <Settings className="h-4 w-4 text-muted-foreground" />
                  <CardTitle className="text-sm font-semibold">Configuration</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { key: 'Framework', value: 'Quarkus 3.x' },
                    { key: 'Runtime', value: 'Java 21 (GraalVM)' },
                    { key: 'Protocol', value: 'gRPC / REST' },
                    { key: 'Observability', value: 'OpenTelemetry' },
                    { key: 'Region', value: service.region },
                    { key: 'Version', value: service.version },
                    { key: 'Replicas', value: String(service.instances) },
                    { key: 'Health Endpoint', value: '/health/live' },
                    { key: 'Metrics Endpoint', value: '/metrics' },
                  ].map((item) => (
                    <div key={item.key} className="flex items-center justify-between py-2 border-b border-border/30 last:border-0">
                      <span className="text-xs text-muted-foreground">{item.key}</span>
                      <code className="text-xs font-mono bg-muted/50 px-2 py-0.5 rounded">{item.value}</code>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}

function MetricCard({
  label,
  value,
  unit,
  icon: Icon,
  color,
}: {
  label: string
  value: number
  unit: string
  icon: React.ElementType
  color: string
}) {
  const isPercent = unit === '%'
  return (
    <Card className="border-border/50 bg-muted/20">
      <CardContent className="p-3">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Icon className={`h-3.5 w-3.5 ${color}`} />
            <span className="text-[10px] text-muted-foreground">{label}</span>
          </div>
        </div>
        <p className={`text-lg font-bold font-mono ${color}`}>
          {typeof value === 'number' && value >= 1000
            ? `${(value / 1000).toFixed(1)}k`
            : value.toFixed(unit === '%' ? 1 : 0)}
          <span className="text-xs text-muted-foreground ml-1">{unit}</span>
        </p>
        {isPercent && (
          <Progress value={value} className={`h-1.5 mt-2 ${getProgressColor(value)}`} />
        )}
      </CardContent>
    </Card>
  )
}
