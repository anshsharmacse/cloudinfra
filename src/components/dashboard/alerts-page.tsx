'use client'

import { useEffect, useState, useCallback, useMemo } from 'react'
import { motion } from 'framer-motion'
import {
  AlertTriangle,
  XCircle,
  Info,
  CheckCircle2,
  Clock,
  Bell,
  Flame,
  Eye,
  Search,
  BarChart3,
  List,
  GitBranch,
  Plus,
  Pencil,
  Trash2,
  ShieldCheck,
  Timer,
  Target,
} from 'lucide-react'
import { Bar, BarChart, Cell, XAxis, YAxis, CartesianGrid } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import type { ChartConfig } from '@/components/ui/chart'
import { CrudDialog, FormField } from '@/components/crud-dialog'
import { useToast } from '@/hooks/use-toast'

interface Alert {
  id: string
  severity: 'critical' | 'warning' | 'info'
  status: 'firing' | 'acknowledged' | 'resolved'
  title: string
  message: string
  source: string
  service: string
  timestamp: string
  labels?: Record<string, string>
}

const fallbackAlerts: Alert[] = [
  { id: '1', severity: 'critical', status: 'firing', title: 'API Gateway High Latency', message: 'P99 latency has exceeded 2000ms threshold for the last 5 minutes.', source: 'Prometheus', service: 'api-gateway', timestamp: '2 min ago' },
  { id: '2', severity: 'warning', status: 'firing', title: 'Payment Service Memory Pressure', message: 'Memory usage has exceeded 85% on 2 of 4 payment-service instances.', source: 'CloudWatch', service: 'payment-service', timestamp: '15 min ago' },
  { id: '3', severity: 'warning', status: 'acknowledged', title: 'Database Connection Pool Near Capacity', message: 'Connection pool utilization at 88%.', source: 'DataDog', service: 'user-service', timestamp: '23 min ago' },
  { id: '4', severity: 'critical', status: 'firing', title: 'Analytics Engine Unreachable', message: 'All health checks failing. Service appears to be completely down.', source: 'Kubernetes', service: 'analytics-engine', timestamp: '45 min ago' },
  { id: '5', severity: 'info', status: 'resolved', title: 'SSL Certificate Renewed', message: 'SSL certificate for *.cloudinfra.io has been successfully renewed.', source: 'ACM', service: 'cloudfront', timestamp: '2 hr ago' },
]

const severityChartConfig: ChartConfig = {
  critical: { label: 'Critical', color: 'hsl(0, 72%, 51%)' },
  warning: { label: 'Warning', color: 'hsl(38, 92%, 50%)' },
  info: { label: 'Info', color: 'hsl(199, 89%, 48%)' },
}

const AWS_REGIONS = [
  'us-east-1', 'us-east-2', 'us-west-1', 'us-west-2',
  'eu-west-1', 'eu-west-2', 'eu-central-1', 'ap-southeast-1',
]

function SeverityIcon({ severity }: { severity: Alert['severity'] }) {
  const config = {
    critical: { icon: XCircle, className: 'h-5 w-5 text-red-500 dark:text-red-400' },
    warning: { icon: AlertTriangle, className: 'h-5 w-5 text-amber-600 dark:text-amber-400' },
    info: { icon: Info, className: 'h-5 w-5 text-sky-600 dark:text-sky-400' },
  }[severity]
  const Icon = config.icon
  return <Icon className={config.className} />
}

function SeverityDot({ severity }: { severity: Alert['severity'] }) {
  const colors: Record<Alert['severity'], string> = {
    critical: 'bg-red-500',
    warning: 'bg-amber-500',
    info: 'bg-sky-500',
  }
  return <div className={`h-3 w-3 rounded-full border-2 border-background ${colors[severity]}`} />
}

function StatusBadge({ status }: { status: Alert['status'] }) {
  const styles: Record<Alert['status'], string> = {
    firing: 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/25 font-semibold',
    acknowledged: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/25',
    resolved: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25',
  }
  const icons: Record<Alert['status'], React.ElementType> = {
    firing: Flame,
    acknowledged: Eye,
    resolved: CheckCircle2,
  }
  const Icon = icons[status]
  return (
    <Badge variant="outline" className={`text-[10px] font-medium gap-1 ${styles[status]}`}>
      <Icon className="h-3 w-3" />
      {status}
    </Badge>
  )
}

interface AlertCardProps {
  alert: Alert
  index: number
  onEdit: (alert: Alert) => void
  onDelete: (alert: Alert) => void
  onAcknowledge: (alert: Alert) => void
  onResolve: (alert: Alert) => void
}

function AlertCard({ alert, index, onEdit, onDelete, onAcknowledge, onResolve }: AlertCardProps) {
  const isCritical = alert.severity === 'critical'
  const borderClass = isCritical && alert.status === 'firing' ? 'border-red-500/30' : 'border-border/50'

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: index * 0.04 }}
    >
      <Card className={`group border ${borderClass} bg-card/50 backdrop-blur-sm hover:border-border/80 transition-all card-hover-transition`}>
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 shrink-0">
              <SeverityIcon severity={alert.severity} />
            </div>
            <div className="flex-1 min-w-0 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold">{alert.title}</h3>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[10px] text-muted-foreground font-mono">{alert.service}</span>
                    <span className="text-[10px] text-muted-foreground">{alert.source}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <StatusBadge status={alert.status} />
                  <div className="card-actions-hidden flex items-center gap-0.5 ml-1">
                    <button
                      onClick={() => onEdit(alert)}
                      className="p-1.5 rounded-md bg-muted/60 hover:bg-muted text-muted-foreground hover:text-foreground transition-all"
                      aria-label="Edit alert"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => onDelete(alert)}
                      className="p-1.5 rounded-md bg-muted/60 hover:bg-red-500/15 text-muted-foreground hover:text-red-500 transition-all"
                      aria-label="Delete alert"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">{alert.message}</p>
              {alert.labels && (
                <div className="flex flex-wrap gap-1.5">
                  {Object.entries(alert.labels).map(([key, value]) => (
                    <span key={key} className="text-[9px] font-mono bg-muted/50 text-muted-foreground px-1.5 py-0.5 rounded">
                      {key}={value}
                    </span>
                  ))}
                </div>
              )}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  {alert.timestamp}
                </div>
                {alert.status === 'firing' && (
                  <div className="flex gap-1.5">
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-6 text-[10px] gap-1 px-2"
                      onClick={() => onAcknowledge(alert)}
                    >
                      <Eye className="h-3 w-3" />
                      Acknowledge
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-6 text-[10px] gap-1 px-2 text-emerald-500 border-emerald-500/30 hover:bg-emerald-500/10"
                      onClick={() => onResolve(alert)}
                    >
                      <ShieldCheck className="h-3 w-3" />
                      Resolve
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

function getIncidentStatusStyle(status: string) {
  switch (status) {
    case 'resolved': return { color: 'bg-emerald-500', ring: 'ring-emerald-500/20', border: 'border-emerald-500/30' }
    case 'investigating': return { color: 'bg-amber-500', ring: 'ring-amber-500/30', border: 'border-amber-500/30' }
    case 'critical': return { color: 'bg-red-500', ring: 'ring-red-500/40', border: 'border-red-500/30' }
    default: return { color: 'bg-sky-500', ring: 'ring-sky-500/20', border: 'border-sky-500/30' }
  }
}

function generateIncidentTimelineData() {
  const now = new Date()
  const incidents = [
    { id: 'inc-1', title: 'API Gateway partial outage', status: 'resolved', severity: 'critical', service: 'api-gateway', duration: '23 min', date: new Date(now.getTime() - 0.5 * 3600000), resolved: true },
    { id: 'inc-2', title: 'Payment service latency spike', status: 'investigating', severity: 'warning', service: 'payment-service', duration: '45 min', date: new Date(now.getTime() - 2 * 3600000), resolved: false },
    { id: 'inc-3', title: 'Database connection pool exhaustion', status: 'resolved', severity: 'critical', service: 'user-service', duration: '12 min', date: new Date(now.getTime() - 6 * 3600000), resolved: true },
    { id: 'inc-4', title: 'CDN cache invalidation error', status: 'resolved', severity: 'warning', service: 'cloudfront', duration: '8 min', date: new Date(now.getTime() - 18 * 3600000), resolved: true },
    { id: 'inc-5', title: 'Auth service auto-scale event', status: 'resolved', severity: 'info', service: 'auth-service', duration: '5 min', date: new Date(now.getTime() - 24 * 3600000), resolved: true },
    { id: 'inc-6', title: 'Memory pressure on search cluster', status: 'investigating', severity: 'warning', service: 'search-service', duration: '1 hr 20 min', date: new Date(now.getTime() - 32 * 3600000), resolved: false },
    { id: 'inc-7', title: 'SSL certificate expiry warning', status: 'resolved', severity: 'info', service: 'cloudfront', duration: '2 min', date: new Date(now.getTime() - 48 * 3600000), resolved: true },
    { id: 'inc-8', title: 'EKS node not ready', status: 'resolved', severity: 'critical', service: 'prod-cluster', duration: '15 min', date: new Date(now.getTime() - 72 * 3600000), resolved: true },
  ]
  return incidents.sort((a, b) => b.date.getTime() - a.date.getTime())
}

function IncidentTimelineWidget() {
  const incidents = generateIncidentTimelineData()

  const formatTime = (date: Date) => {
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffHrs = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffHrs / 24)
    if (diffHrs < 1) return `${Math.floor(diffMs / 60000)} min ago`
    if (diffHrs < 24) return `${diffHrs}h ago`
    if (diffDays === 1) return 'Yesterday'
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  const activeCount = incidents.filter(i => i.status === 'investigating').length
  const resolvedCount = incidents.filter(i => i.status === 'resolved').length

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" />
              Incident Timeline
            </CardTitle>
            <CardDescription className="text-[11px]">Recent infrastructure incidents</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            {activeCount > 0 && (
              <Badge variant="outline" className="text-[9px] px-1.5 py-0 bg-amber-500/10 text-amber-500 border-amber-500/20">
                {activeCount} active
              </Badge>
            )}
            <Badge variant="outline" className="text-[9px] px-1.5 py-0 bg-emerald-500/10 text-emerald-500 border-emerald-500/20">
              {resolvedCount} resolved
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="relative max-h-[360px] overflow-y-auto custom-scrollbar pr-2">
          {/* Vertical line */}
          <div className="absolute left-[15px] top-2 bottom-2 w-px bg-border/50" />

          <div className="space-y-0">
            {incidents.map((incident, index) => {
              const style = getIncidentStatusStyle(incident.status)
              const isActive = incident.status === 'investigating'
              return (
                <motion.div
                  key={incident.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.25, delay: index * 0.06 }}
                  className="relative pl-10 pb-5 last:pb-0"
                >
                  {/* Dot */}
                  <div className={`absolute left-[11px] top-1.5 h-[9px] w-[9px] rounded-full border-2 border-background ${style.color} ${isActive ? 'ring-2 ' + style.ring + ' animate-pulse' : ''}`} />

                  {/* Content card */}
                  <div className={`rounded-lg border p-3 transition-colors hover:bg-muted/30 ${isActive ? style.border + ' bg-amber-500/5' : 'border-border/40'}`}>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <h4 className={`text-xs font-semibold ${incident.severity === 'critical' ? 'text-red-500' : incident.severity === 'warning' ? 'text-amber-600 dark:text-amber-400' : 'text-foreground'}`}>
                          {incident.title}
                        </h4>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[10px] font-mono text-muted-foreground">{incident.service}</span>
                          <span className="text-[10px] text-muted-foreground">·</span>
                          <span className="text-[10px] text-muted-foreground">{incident.duration}</span>
                        </div>
                      </div>
                      <Badge
                        variant="outline"
                        className={`text-[9px] px-1.5 py-0 shrink-0 ${
                          incident.status === 'resolved'
                            ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                            : incident.status === 'investigating'
                            ? 'bg-amber-500/10 text-amber-500 border-amber-500/20'
                            : 'bg-red-500/10 text-red-500 border-red-500/20'
                        }`}
                      >
                        {incident.status === 'resolved' ? '✓ Resolved' : incident.status === 'investigating' ? '◎ Investigating' : '● Critical'}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-1 text-[10px] text-muted-foreground mt-1.5">
                      <Clock className="h-2.5 w-2.5" />
                      {formatTime(incident.date)}
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function TimelineAlertItem({ alert, index, isLast }: { alert: Alert; index: number; isLast: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.25, delay: index * 0.05 }}
      className="relative pl-8 pb-8"
    >
      {!isLast && (
        <div className="absolute left-[14px] top-8 bottom-0 w-px bg-border/40 dark:bg-border/50" />
      )}
      <div className="absolute left-2 top-2">
        <SeverityDot severity={alert.severity} />
      </div>
      <div className="rounded-lg border border-border/50 bg-card/50 backdrop-blur-sm p-4 hover:border-border/80 transition-colors card-hover-transition">
        <div className="flex items-start justify-between gap-2 mb-1.5">
          <div>
            <h3 className="text-xs font-semibold">{alert.title}</h3>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-[10px] text-muted-foreground font-mono">{alert.service}</span>
              <span className="text-[10px] text-muted-foreground">·</span>
              <span className="text-[10px] text-muted-foreground">{alert.source}</span>
            </div>
          </div>
          <StatusBadge status={alert.status} />
        </div>
        <p className="text-[11px] text-muted-foreground leading-relaxed line-clamp-2">{alert.message}</p>
        <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground mt-2">
          <Clock className="h-3 w-3" />
          {alert.timestamp}
        </div>
      </div>
    </motion.div>
  )
}

function SeverityDistributionChart({ alerts }: { alerts: Alert[] }) {
  const chartData = useMemo(() => {
    const data = [
      { severity: 'Critical', count: alerts.filter(a => a.severity === 'critical').length, fill: 'hsl(0, 72%, 51%)' },
      { severity: 'Warning', count: alerts.filter(a => a.severity === 'warning').length, fill: 'hsl(38, 92%, 50%)' },
      { severity: 'Info', count: alerts.filter(a => a.severity === 'info').length, fill: 'hsl(199, 89%, 48%)' },
    ]
    return data
  }, [alerts])

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold">Severity Distribution</CardTitle>
          <BarChart3 className="h-4 w-4 text-muted-foreground" />
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <ChartContainer config={severityChartConfig} className="h-[180px] w-full">
          <BarChart data={chartData} layout="vertical" margin={{ left: 0, right: 10, top: 5, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="oklch(1 0 0 / 5%)" horizontal={false} />
            <XAxis type="number" tickLine={false} axisLine={false} tick={{ fontSize: 10 }} stroke="oklch(0.5 0 0)" />
            <YAxis type="category" dataKey="severity" tickLine={false} axisLine={false} tick={{ fontSize: 11 }} stroke="oklch(0.5 0 0)" width={65} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Bar dataKey="count" radius={[0, 4, 4, 0]} animationDuration={800}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} className="hover:opacity-80 transition-opacity cursor-pointer" />
              ))}
            </Bar>
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

interface AlertFormData {
  title: string
  description: string
  severity: string
  source: string
  service: string
  region: string
}

const defaultAlertForm: AlertFormData = {
  title: '',
  description: '',
  severity: 'info',
  source: '',
  service: '',
  region: 'us-east-1',
}

// ─── Alert Severity Trend (CSS-based stacked bar chart) ──────────
function generateSeverityTrendData() {
  const now = new Date()
  const data = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 86400000)
    const dayLabel = d.toLocaleDateString('en-US', { weekday: 'short' })
    const isWeekday = d.getDay() >= 1 && d.getDay() <= 5
    data.push({
      day: dayLabel,
      critical: Math.round((isWeekday ? 2 : 0) + Math.random() * 3),
      warning: Math.round((isWeekday ? 4 : 1) + Math.random() * 5),
      info: Math.round((isWeekday ? 6 : 2) + Math.random() * 6),
    })
  }
  return data
}
const severityTrendData = generateSeverityTrendData()

function AlertSeverityTrend() {
  const maxTotal = Math.max(...severityTrendData.map(d => d.critical + d.warning + d.info))

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-primary" />
              Alert Severity Trend
            </CardTitle>
            <CardDescription className="text-[11px]">Alerts by severity · Past 7 days</CardDescription>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <div className="h-2 w-3 rounded-sm bg-red-500" />
              <span className="text-[9px] text-muted-foreground">Critical</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="h-2 w-3 rounded-sm bg-amber-500" />
              <span className="text-[9px] text-muted-foreground">Warning</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="h-2 w-3 rounded-sm bg-sky-500" />
              <span className="text-[9px] text-muted-foreground">Info</span>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex items-end gap-3 h-[120px]">
          {severityTrendData.map((day, i) => {
            const total = day.critical + day.warning + day.info
            const heightPct = maxTotal > 0 ? (total / maxTotal) * 100 : 0
            const critPct = total > 0 ? (day.critical / total) * 100 : 0
            const warnPct = total > 0 ? (day.warning / total) * 100 : 0
            const infoPct = total > 0 ? (day.info / total) * 100 : 0

            return (
              <div key={day.day} className="flex-1 flex flex-col items-center gap-1.5">
                <span className="text-[10px] font-mono font-medium">{total}</span>
                <div
                  className="w-full max-w-[40px] rounded-t-md overflow-hidden flex flex-col justify-end transition-all duration-700"
                  style={{ height: `${Math.max(heightPct, 4)}%` }}
                >
                  {day.info > 0 && (
                    <motion.div
                      className="bg-sky-500/80"
                      initial={{ height: 0 }}
                      animate={{ height: `${infoPct}%` }}
                      transition={{ duration: 0.6, delay: 0.1 + i * 0.08 }}
                    />
                  )}
                  {day.warning > 0 && (
                    <motion.div
                      className="bg-amber-500/80"
                      initial={{ height: 0 }}
                      animate={{ height: `${warnPct}%` }}
                      transition={{ duration: 0.6, delay: 0.15 + i * 0.08 }}
                    />
                  )}
                  {day.critical > 0 && (
                    <motion.div
                      className="bg-red-500/80 rounded-t-sm"
                      initial={{ height: 0 }}
                      animate={{ height: `${critPct}%` }}
                      transition={{ duration: 0.6, delay: 0.2 + i * 0.08 }}
                    />
                  )}
                </div>
                <span className="text-[10px] text-muted-foreground">{day.day}</span>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}

export function AlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [loading, setLoading] = useState(true)
  const [severityFilter, setSeverityFilter] = useState<Alert['severity'] | 'all'>('all')
  const [statusFilter, setStatusFilter] = useState<Alert['status'] | 'all'>('all')
  const [search, setSearch] = useState('')

  // CRUD state
  const [crudOpen, setCrudOpen] = useState(false)
  const [crudMode, setCrudMode] = useState<'create' | 'edit' | 'delete'>('create')
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null)
  const [formData, setFormData] = useState<AlertFormData>(defaultAlertForm)
  const { toast } = useToast()

  const fetchAlerts = useCallback(async () => {
    try {
      const res = await fetch('/api/alerts')
      if (res.ok) {
        const json = await res.json()
        setAlerts(json)
      } else {
        setAlerts(fallbackAlerts)
      }
    } catch {
      setAlerts(fallbackAlerts)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchAlerts()
    const interval = setInterval(fetchAlerts, 15000)
    return () => clearInterval(interval)
  }, [fetchAlerts])

  const filteredAlerts = alerts.filter((a) => {
    const matchesSeverity = severityFilter === 'all' || a.severity === severityFilter
    const matchesStatus = statusFilter === 'all' || a.status === statusFilter
    const matchesSearch = search === '' ||
      a.title.toLowerCase().includes(search.toLowerCase()) ||
      a.service.toLowerCase().includes(search.toLowerCase()) ||
      a.message.toLowerCase().includes(search.toLowerCase())
    return matchesSeverity && matchesStatus && matchesSearch
  })

  const counts = {
    critical: alerts.filter((a) => a.severity === 'critical').length,
    warning: alerts.filter((a) => a.severity === 'warning').length,
    info: alerts.filter((a) => a.severity === 'info').length,
    firing: alerts.filter((a) => a.status === 'firing').length,
  }

  const alertsByService = useMemo(() => {
    const groups: Record<string, Alert[]> = {}
    for (const a of filteredAlerts) {
      if (!groups[a.service]) groups[a.service] = []
      groups[a.service].push(a)
    }
    return Object.entries(groups)
      .sort((a, b) => b[1].length - a[1].length)
  }, [filteredAlerts])

  const handleAdd = () => {
    setFormData(defaultAlertForm)
    setSelectedAlert(null)
    setCrudMode('create')
    setCrudOpen(true)
  }

  const handleEdit = (alert: Alert) => {
    setSelectedAlert(alert)
    setFormData({
      title: alert.title,
      description: alert.message,
      severity: alert.severity,
      source: alert.source,
      service: alert.service,
      region: 'us-east-1',
    })
    setCrudMode('edit')
    setCrudOpen(true)
  }

  const handleDelete = (alert: Alert) => {
    setSelectedAlert(alert)
    setCrudMode('delete')
    setCrudOpen(true)
  }

  const handleAcknowledge = async (alert: Alert) => {
    try {
      const res = await fetch(`/api/alerts?id=${alert.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'acknowledged' }),
      })
      if (!res.ok) throw new Error('Failed to acknowledge')
      toast({ title: 'Alert Acknowledged', description: alert.title })
      fetchAlerts()
    } catch {
      toast({ title: 'Error', description: 'Failed to acknowledge alert', variant: 'destructive' })
    }
  }

  const handleResolve = async (alert: Alert) => {
    try {
      const res = await fetch(`/api/alerts?id=${alert.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'resolved' }),
      })
      if (!res.ok) throw new Error('Failed to resolve')
      toast({ title: 'Alert Resolved', description: alert.title })
      fetchAlerts()
    } catch {
      toast({ title: 'Error', description: 'Failed to resolve alert', variant: 'destructive' })
    }
  }

  const handleSubmit = async () => {
    if (!formData.title.trim()) {
      toast({ title: 'Validation Error', description: 'Alert title is required', variant: 'destructive' })
      return
    }

    try {
      if (crudMode === 'create') {
        const res = await fetch('/api/alerts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        })
        if (!res.ok) throw new Error('Failed to create alert')
        toast({ title: 'Alert Created', description: `${formData.title}` })
      } else if (crudMode === 'edit' && selectedAlert) {
        const res = await fetch(`/api/alerts?id=${selectedAlert.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        })
        if (!res.ok) throw new Error('Failed to update alert')
        toast({ title: 'Alert Updated', description: `${formData.title}` })
      }
      setCrudOpen(false)
      fetchAlerts()
    } catch {
      toast({ title: 'Error', description: `Failed to ${crudMode} alert`, variant: 'destructive' })
    }
  }

  const handleDeleteConfirm = async () => {
    if (!selectedAlert) return
    try {
      const res = await fetch(`/api/alerts?id=${selectedAlert.id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to delete')
      toast({ title: 'Alert Deleted', description: selectedAlert.title })
      setCrudOpen(false)
      fetchAlerts()
    } catch {
      toast({ title: 'Error', description: 'Failed to delete alert', variant: 'destructive' })
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <Skeleton className="h-8 w-48 mb-1" />
          <Skeleton className="h-4 w-72" />
        </div>
        <div className="flex gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-8 w-24 rounded-lg" />
          ))}
        </div>
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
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
      className="space-y-6 page-accent-alerts mesh-gradient-violet"
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-animated-gradient">Alerts</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Monitor and manage infrastructure alerts and incidents
          </p>
        </div>
        <Button size="sm" onClick={handleAdd} className="gap-1.5">
          <Plus className="h-4 w-4" />
          Create Alert
        </Button>
      </div>

      {/* Summary Badges */}
      <div className="flex flex-wrap gap-3">
        <Card className="severity-critical-badge px-4 py-3 card-hover-transition">
          <div className="flex items-center gap-2">
            <XCircle className="h-4 w-4 text-red-500" />
            <div>
              <p className="text-xs text-muted-foreground">Critical</p>
              <p className="text-lg font-bold text-red-500 font-mono">{counts.critical}</p>
            </div>
          </div>
        </Card>
        <Card className="severity-warning-badge px-4 py-3 card-hover-transition">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-500" />
            <div>
              <p className="text-xs text-muted-foreground">Warnings</p>
              <p className="text-lg font-bold text-amber-600 dark:text-amber-400 font-mono">{counts.warning}</p>
            </div>
          </div>
        </Card>
        <Card className="severity-info-badge px-4 py-3 card-hover-transition badge-glow-success">
          <div className="flex items-center gap-2">
            <Info className="h-4 w-4 text-sky-600 dark:text-sky-400" />
            <div>
              <p className="text-xs text-muted-foreground">Info</p>
              <p className="text-lg font-bold text-sky-600 dark:text-sky-400 font-mono">{counts.info}</p>
            </div>
          </div>
        </Card>
        <Card className="severity-critical-badge px-4 py-3 card-hover-transition badge-glow-danger">
          <div className="flex items-center gap-2">
            <Flame className="h-4 w-4 text-red-500 dark:text-red-400" />
            <div>
              <p className="text-xs text-muted-foreground">Firing Now</p>
              <p className="text-lg font-bold text-red-600 dark:text-red-400 font-mono">{counts.firing}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* SLA Compliance */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.05 }}
      >
        <div className="mb-2">
          <h2 className="text-sm font-semibold text-animated-gradient">SLA Compliance</h2>
          <p className="text-[11px] text-muted-foreground mt-0.5">Service level agreement tracking</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* MTTR Card */}
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.06 }}>
            <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10">
                  <Timer className="h-5 w-5 text-emerald-500" />
                </div>
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">MTTR</p>
                  <p className="text-2xl font-bold font-mono">12<span className="text-sm text-muted-foreground font-normal ml-0.5">min</span></p>
                  <p className="text-[10px] text-emerald-500 font-medium">Below 15min target</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* SLA Target Card */}
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.08 }}>
            <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-sky-500/10">
                  <Target className="h-5 w-5 text-sky-500" />
                </div>
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">SLA Target</p>
                  <p className="text-2xl font-bold font-mono">99.9<span className="text-sm text-muted-foreground font-normal ml-0.5">%</span></p>
                  <p className="text-[10px] text-sky-500 font-medium">Tier 1 uptime guarantee</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Current Compliance with SVG Ring */}
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }}>
            <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="relative flex h-12 w-12 items-center justify-center">
                  <svg className="h-12 w-12 -rotate-90" viewBox="0 0 48 48">
                    <circle cx="24" cy="24" r="20" fill="none" stroke="oklch(0.5 0 0 / 0.08)" strokeWidth="4" />
                    <motion.circle
                      cx="24" cy="24" r="20" fill="none"
                      stroke="#10b981" strokeWidth="4" strokeLinecap="round"
                      strokeDasharray={`${2 * Math.PI * 20}`}
                      initial={{ strokeDashoffset: 2 * Math.PI * 20 }}
                      animate={{ strokeDashoffset: 2 * Math.PI * 20 * (1 - 0.9987) }}
                      transition={{ duration: 1.5, ease: 'easeOut', delay: 0.3 }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-[9px] font-bold font-mono text-emerald-500">99.9</span>
                  </div>
                </div>
                <div>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Current</p>
                  <p className="text-2xl font-bold font-mono">99.87<span className="text-sm text-muted-foreground font-normal ml-0.5">%</span></p>
                  <p className="text-[10px] text-amber-500 font-medium">Close to threshold</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </motion.div>

      {/* Alert Severity Trend */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.06 }}
      >
        <AlertSeverityTrend />
      </motion.div>

      {/* Incident Timeline Widget */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.08 }}
      >
        <IncidentTimelineWidget />
      </motion.div>

      {/* Severity Distribution Chart + Filters */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <SeverityDistributionChart alerts={alerts} />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="lg:col-span-2"
        >
          <div className="flex flex-col gap-3">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search alerts..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9 h-9 text-xs"
                />
              </div>
              <div className="flex gap-1.5">
                {(['all', 'critical', 'warning', 'info'] as const).map((s) => (
                  <button
                    key={s}
                    onClick={() => setSeverityFilter(s)}
                    className={`px-2.5 py-1.5 rounded-md text-[10px] font-medium transition-all duration-200 ${
                      severityFilter === s
                        ? 'bg-primary/15 text-primary border border-primary/30 shadow-sm shadow-primary/10'
                        : 'bg-muted/50 text-muted-foreground hover:bg-muted border border-transparent'
                    }`}
                  >
                    {s === 'all' ? 'All Severity' : s.charAt(0).toUpperCase() + s.slice(1)}
                  </button>
                ))}
              </div>
              <Separator orientation="vertical" className="hidden sm:block h-9" />
              <div className="flex gap-1.5">
                {(['all', 'firing', 'acknowledged', 'resolved'] as const).map((s) => (
                  <button
                    key={s}
                    onClick={() => setStatusFilter(s)}
                    className={`px-2.5 py-1.5 rounded-md text-[10px] font-medium transition-all duration-200 ${
                      statusFilter === s
                        ? 'bg-primary/15 text-primary border border-primary/30 shadow-sm shadow-primary/10'
                        : 'bg-muted/50 text-muted-foreground hover:bg-muted border border-transparent'
                    }`}
                  >
                    {s === 'all' ? 'All Status' : s.charAt(0).toUpperCase() + s.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <GitBranch className="h-4 w-4" />
                  Alerts by Service
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="flex flex-wrap gap-2">
                  {alertsByService.map(([service, serviceAlerts]) => (
                    <div
                      key={service}
                      className="flex items-center gap-2 rounded-md bg-muted/30 px-2.5 py-1.5 hover:bg-muted/50 transition-colors cursor-pointer"
                    >
                      <span className="text-[11px] font-mono font-medium">{service}</span>
                      <Badge
                        variant="outline"
                        className={`text-[9px] px-1.5 py-0 ${
                          serviceAlerts.some(a => a.severity === 'critical') ? 'border-red-500/30 text-red-500' :
                          serviceAlerts.some(a => a.severity === 'warning') ? 'border-amber-500/30 text-amber-500' :
                          'border-sky-500/30 text-sky-500'
                        }`}
                      >
                        {serviceAlerts.length}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </motion.div>
      </div>

      {/* View Tabs */}
      <Tabs defaultValue="list" className="w-full">
        <TabsList>
          <TabsTrigger value="list">
            <List className="h-3.5 w-3.5 mr-1.5" />
            List View
          </TabsTrigger>
          <TabsTrigger value="timeline">
            <Clock className="h-3.5 w-3.5 mr-1.5" />
            Timeline
          </TabsTrigger>
        </TabsList>

        <TabsContent value="list">
          <div className="space-y-3">
            {filteredAlerts.map((alert, index) => (
              <AlertCard
                key={alert.id}
                alert={alert}
                index={index}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onAcknowledge={handleAcknowledge}
                onResolve={handleResolve}
              />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="timeline">
          <div className="ml-2 mt-2">
            {filteredAlerts.map((alert, index) => (
              <TimelineAlertItem
                key={alert.id}
                alert={alert}
                index={index}
                isLast={index === filteredAlerts.length - 1}
              />
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {filteredAlerts.length === 0 && (
        <div className="text-center py-12">
          <Bell className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">No alerts matching your filters</p>
        </div>
      )}

      {/* CRUD Dialog */}
      <CrudDialog
        open={crudOpen}
        onOpenChange={setCrudOpen}
        title="Alert"
        mode={crudMode}
        onSubmit={handleSubmit}
        onDelete={handleDeleteConfirm}
      >
        <div className="grid gap-4">
          <FormField label="Title" required>
            <Input
              value={formData.title}
              onChange={(e) => setFormData((f) => ({ ...f, title: e.target.value }))}
              placeholder="Alert title..."
              className="h-8 text-xs"
            />
          </FormField>
          <FormField label="Description">
            <Textarea
              value={formData.description}
              onChange={(e) => setFormData((f) => ({ ...f, description: e.target.value }))}
              placeholder="Describe the alert..."
              className="text-xs min-h-[60px]"
            />
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Severity">
              <Select value={formData.severity} onValueChange={(v) => setFormData((f) => ({ ...f, severity: v }))}>
                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="critical">Critical</SelectItem>
                  <SelectItem value="warning">Warning</SelectItem>
                  <SelectItem value="info">Info</SelectItem>
                </SelectContent>
              </Select>
            </FormField>
            <FormField label="Source">
              <Input
                value={formData.source}
                onChange={(e) => setFormData((f) => ({ ...f, source: e.target.value }))}
                placeholder="Prometheus"
                className="h-8 text-xs"
              />
            </FormField>
            <FormField label="Service">
              <Input
                value={formData.service}
                onChange={(e) => setFormData((f) => ({ ...f, service: e.target.value }))}
                placeholder="api-gateway"
                className="h-8 text-xs"
              />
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
          </div>
        </div>
      </CrudDialog>
    </motion.div>
  )
}
