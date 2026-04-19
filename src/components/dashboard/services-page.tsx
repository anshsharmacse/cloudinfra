'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Wrench,
  Cpu,
  HardDrive,
  Clock,
  Zap,
  ChevronDown,
  ChevronUp,
  Activity,
  Globe,
  Pause,
  Play,
  Trash2,
  Terminal,
  TrendingUp,
  TrendingDown,
  Minus,
  Plus,
  Pencil,
  MoreHorizontal,
  Network,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { CrudDialog, FormField } from '@/components/crud-dialog'
import { useToast } from '@/hooks/use-toast'

interface Service {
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
  endpoints?: Array<{ path: string; method: string }>
  framework?: string
  port?: number
  team?: string
  description?: string
}

const fallbackServices: Service[] = [
  { id: '1', name: 'api-gateway', status: 'healthy', cpu: 42, memory: 58, latency: 12, requestsPerSec: 12500, errorRate: 0.02, uptime: '99.98%', version: 'v2.14.3', region: 'us-east-1', instances: 4, lastDeploy: '10 min ago', endpoints: [{ path: '/api/v2/*', method: 'ALL' }, { path: '/health', method: 'GET' }] },
  { id: '2', name: 'auth-service', status: 'healthy', cpu: 35, memory: 44, latency: 8, requestsPerSec: 8900, errorRate: 0.01, uptime: '99.99%', version: 'v3.5.0', region: 'us-east-1', instances: 3, lastDeploy: '2 hr ago', endpoints: [{ path: '/auth/login', method: 'POST' }, { path: '/auth/verify', method: 'GET' }] },
  { id: '3', name: 'user-service', status: 'degraded', cpu: 78, memory: 86, latency: 145, requestsPerSec: 4200, errorRate: 1.2, uptime: '99.45%', version: 'v4.1.2', region: 'us-east-1', instances: 3, lastDeploy: '2 hr ago', endpoints: [{ path: '/users/*', method: 'ALL' }] },
  { id: '4', name: 'payment-service', status: 'healthy', cpu: 55, memory: 62, latency: 23, requestsPerSec: 3400, errorRate: 0.05, uptime: '99.97%', version: 'v3.2.1', region: 'us-west-2', instances: 4, lastDeploy: '45 min ago', endpoints: [{ path: '/payments/process', method: 'POST' }, { path: '/payments/refund', method: 'POST' }] },
  { id: '5', name: 'notification-svc', status: 'healthy', cpu: 18, memory: 32, latency: 5, requestsPerSec: 6800, errorRate: 0.0, uptime: '100%', version: 'v1.8.0', region: 'us-east-1', instances: 2, lastDeploy: '5 min ago', endpoints: [{ path: '/notify/*', method: 'POST' }] },
  { id: '6', name: 'search-service', status: 'healthy', cpu: 48, memory: 71, latency: 34, requestsPerSec: 9200, errorRate: 0.08, uptime: '99.96%', version: 'v2.0.4', region: 'eu-west-1', instances: 3, lastDeploy: '1 day ago', endpoints: [{ path: '/search', method: 'GET' }, { path: '/suggest', method: 'GET' }] },
]

const AWS_REGIONS = [
  'us-east-1', 'us-east-2', 'us-west-1', 'us-west-2',
  'eu-west-1', 'eu-west-2', 'eu-central-1', 'ap-southeast-1',
  'ap-southeast-2', 'ap-northeast-1', 'sa-east-1',
]

function StatusIcon({ status }: { status: Service['status'] }) {
  switch (status) {
    case 'healthy':
      return <CheckCircle2 className="h-4 w-4 text-emerald-500" />
    case 'degraded':
      return <AlertTriangle className="h-4 w-4 text-amber-500" />
    case 'down':
      return <XCircle className="h-4 w-4 text-red-500" />
    case 'maintenance':
      return <Wrench className="h-4 w-4 text-slate-400" />
  }
}

function StatusBadge({ status }: { status: Service['status'] }) {
  const styles: Record<Service['status'], string> = {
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

function HealthTrendIcon({ status }: { status: Service['status'] }) {
  switch (status) {
    case 'healthy':
      return <TrendingUp className="h-3 w-3 text-emerald-500" />
    case 'degraded':
      return <TrendingDown className="h-3 w-3 text-amber-500" />
    case 'down':
      return <TrendingDown className="h-3 w-3 text-red-500" />
    case 'maintenance':
      return <Minus className="h-3 w-3 text-slate-400" />
  }
}

function MiniSparkline({ data, color }: { data: number[]; color: string }) {
  const max = Math.max(...data)
  const min = Math.min(...data)
  const range = max - min || 1
  const width = 60
  const height = 20
  const points = data.map((v, i) => {
    const x = (i / (data.length - 1)) * width
    const y = height - ((v - min) / range) * (height - 2) - 1
    return `${x},${y}`
  }).join(' ')

  return (
    <svg width={width} height={height} className="overflow-visible">
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.7}
      />
    </svg>
  )
}

function AnimatedCounter({ value, suffix = '' }: { value: number; suffix?: string }) {
  const [displayed, setDisplayed] = useState(0)
  useEffect(() => {
    let start = 0
    const duration = 800
    const increment = value / (duration / 16)
    const timer = setInterval(() => {
      start += increment
      if (start >= value) {
        setDisplayed(value)
        clearInterval(timer)
      } else {
        setDisplayed(Math.floor(start))
      }
    }, 16)
    return () => clearInterval(timer)
  }, [value])

  return (
    <span className="font-mono counter-animate">
      {displayed}{suffix}
    </span>
  )
}

type LogLevel = 'INFO' | 'WARN' | 'ERROR' | 'DEBUG'

interface LogEntry {
  id: string
  timestamp: string
  level: LogLevel
  service: string
  message: string
}

const logLevelColors: Record<LogLevel, string> = {
  INFO: 'text-sky-400',
  WARN: 'text-amber-400',
  ERROR: 'text-red-400',
  DEBUG: 'text-slate-400',
}

const sampleLogMessages: Array<{ level: LogLevel; service: string; message: string }> = [
  { level: 'INFO', service: 'payment-gateway', message: 'Payment processed successfully for order #ORD-78432 - 23ms' },
  { level: 'WARN', service: 'order-service', message: 'Circuit breaker half-open state detected, retrying upstream connection' },
  { level: 'ERROR', service: 'analytics-engine', message: 'Redis connection timeout after 5000ms, reconnecting...' },
  { level: 'DEBUG', service: 'grpc-gateway', message: 'Request routing to payment-gateway:pool-3, load balancer round-robin' },
  { level: 'INFO', service: 'user-service', message: 'JWT token validated for user_id=u-4821, session extended' },
  { level: 'WARN', service: 'content-delivery', message: 'CDN cache miss ratio increased to 15.2% for region APAC' },
  { level: 'INFO', service: 'notification-service', message: 'Push notification batch sent: 1,247 messages queued' },
  { level: 'ERROR', service: 'order-service', message: 'Failed to process refund: timeout from payment upstream (30s)' },
  { level: 'DEBUG', service: 'analytics-engine', message: 'OpenTelemetry span exported: db.query.orders_select [12ms]' },
  { level: 'INFO', service: 'grpc-gateway', message: 'Health check passed for all 8 upstream services' },
]

function generateTimestamp(): string {
  const now = new Date()
  return now.toISOString().replace('T', ' ').replace('Z', '').slice(0, 23)
}

function generateLogEntry(): LogEntry {
  const sample = sampleLogMessages[Math.floor(Math.random() * sampleLogMessages.length)]
  return {
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    timestamp: generateTimestamp(),
    level: sample.level,
    service: sample.service,
    message: sample.message,
  }
}

function getInitialLogs(): LogEntry[] {
  return sampleLogMessages.slice(0, 10).map((sample, i) => ({
    id: `log-init-${i}`,
    timestamp: new Date(Date.now() - (10 - i) * 2500).toISOString().replace('T', ' ').replace('Z', '').slice(0, 23),
    level: sample.level,
    service: sample.service,
    message: sample.message,
  }))
}

function LogViewer() {
  const [logs, setLogs] = useState<LogEntry[]>(() => getInitialLogs())
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused) return
    const interval = setInterval(() => {
      setLogs((prev) => {
        const newEntry = generateLogEntry()
        const updated = [newEntry, ...prev]
        return updated.slice(0, 50)
      })
    }, 2000 + Math.random() * 1000)
    return () => clearInterval(interval)
  }, [paused])

  const handleClear = useCallback(() => {
    setLogs([])
  }, [])

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
      <CardHeader className="pb-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-muted-foreground" />
            <CardTitle className="text-sm font-semibold">Service Logs</CardTitle>
            <Badge variant="outline" className="text-[10px] font-mono px-1.5 py-0">
              {logs.length} entries
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPaused(!paused)}
              className="h-7 text-[10px] gap-1.5 px-2.5"
            >
              {paused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
              {paused ? 'Resume' : 'Pause'}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleClear}
              className="h-7 text-[10px] gap-1.5 px-2.5"
            >
              <Trash2 className="h-3 w-3" />
              Clear
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <div className="max-h-[300px] overflow-y-auto rounded-lg border border-border/50 bg-background/50">
          <div className="p-2 space-y-px">
            <AnimatePresence initial={false}>
              {logs.length === 0 ? (
                <div className="flex items-center justify-center h-20 text-xs text-muted-foreground">
                  No log entries
                </div>
              ) : (
                logs.map((entry) => (
                  <motion.div
                    key={entry.id}
                    initial={{ opacity: 0, backgroundColor: 'rgba(56, 189, 248, 0.08)' }}
                    animate={{ opacity: 1, backgroundColor: 'rgba(0, 0, 0, 0)' }}
                    transition={{ duration: 0.6 }}
                    className="flex items-start gap-2 px-2 py-1 rounded hover:bg-muted/30 transition-colors"
                  >
                    <span className="text-[10px] text-muted-foreground font-mono shrink-0 pt-px">
                      {entry.timestamp}
                    </span>
                    <span className={`text-[10px] font-mono font-bold shrink-0 w-12 pt-px ${logLevelColors[entry.level]}`}>
                      [{entry.level}]
                    </span>
                    <span className="text-[10px] font-mono text-emerald-400 shrink-0 pt-px">
                      {entry.service}
                    </span>
                    <span className="text-[10px] font-mono text-muted-foreground break-all">
                      - {entry.message}
                    </span>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function getProgressColor(value: number) {
  if (value >= 80) return '[&>[data-slot=progress-indicator]]:bg-red-500'
  if (value >= 60) return '[&>[data-slot=progress-indicator]]:bg-amber-500'
  return '[&>[data-slot=progress-indicator]]:bg-emerald-500'
}

interface ServiceCardProps {
  service: Service
  index: number
  onEdit: (service: Service) => void
  onDelete: (service: Service) => void
}

function ServiceCard({ service, index, onEdit, onDelete }: ServiceCardProps) {
  const [expanded, setExpanded] = useState(false)

  const cpuSparkData = service.status === 'down' || service.status === 'maintenance'
    ? [0, 0, 0, 0, 0, 0]
    : Array.from({ length: 12 }, (_, i) => Math.max(5, service.cpu + (Math.sin(i * 0.8) * 15 + (Math.random() - 0.5) * 10)))
  const memSparkData = service.status === 'down' || service.status === 'maintenance'
    ? [0, 0, 0, 0, 0, 0]
    : Array.from({ length: 12 }, (_, i) => Math.max(5, service.memory + (Math.cos(i * 0.6) * 12 + (Math.random() - 0.5) * 8)))

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
    >
      <Card
        className={`group border-border/50 bg-card/50 backdrop-blur-sm transition-all hover:border-border/80 card-hover-transition ${service.status === 'down' ? 'border-red-500/30' : service.status === 'degraded' ? 'border-amber-500/20' : ''}`}
      >
        <CardContent className="p-4">
          {/* Header */}
          <div className="flex items-center justify-between mb-3">
            <div
              className="flex items-center gap-2.5 cursor-pointer flex-1 min-w-0"
              onClick={() => setExpanded(!expanded)}
            >
              <StatusIcon status={service.status} />
              <div className="min-w-0">
                <h3 className="text-sm font-semibold font-mono truncate">{service.name}</h3>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[10px] text-muted-foreground font-mono">{service.version}</span>
                  <span className="text-[10px] text-muted-foreground">{service.region}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <HealthTrendIcon status={service.status} />
              <StatusBadge status={service.status} />
              <div className="card-actions-hidden flex items-center gap-0.5 ml-1">
                <button
                  onClick={(e) => { e.stopPropagation(); onEdit(service) }}
                  className="p-1.5 rounded-md bg-muted/60 hover:bg-muted text-muted-foreground hover:text-foreground transition-all"
                  aria-label="Edit service"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); onDelete(service) }}
                  className="p-1.5 rounded-md bg-muted/60 hover:bg-red-500/15 text-muted-foreground hover:text-red-500 transition-all"
                  aria-label="Delete service"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <button
                onClick={() => setExpanded(!expanded)}
                className="p-1 rounded-md hover:bg-muted/50 transition-colors"
                aria-label="Toggle details"
              >
                {expanded ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
              </button>
            </div>
          </div>

          {/* Metrics Grid with sparklines */}
          <div
            className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3 cursor-pointer"
            onClick={() => setExpanded(!expanded)}
          >
            <div>
              <div className="flex items-center justify-between text-[10px] text-muted-foreground mb-1">
                <span>CPU</span>
                <span className="font-mono">{service.cpu}%</span>
              </div>
              <Progress value={service.cpu} className={`h-1.5 ${getProgressColor(service.cpu)}`} />
              <div className="mt-1">
                <MiniSparkline data={cpuSparkData} color={service.cpu >= 80 ? '#ef4444' : service.cpu >= 60 ? '#f59e0b' : '#10b981'} />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between text-[10px] text-muted-foreground mb-1">
                <span>Memory</span>
                <span className="font-mono">{service.memory}%</span>
              </div>
              <Progress value={service.memory} className={`h-1.5 ${getProgressColor(service.memory)}`} />
              <div className="mt-1">
                <MiniSparkline data={memSparkData} color={service.memory >= 80 ? '#ef4444' : service.memory >= 60 ? '#f59e0b' : '#0ea5e9'} />
              </div>
            </div>
            <div className="text-xs">
              <span className="text-muted-foreground text-[10px]">Latency</span>
              <p className="font-mono font-medium">{service.latency}ms</p>
            </div>
            <div className="text-xs">
              <span className="text-muted-foreground text-[10px]">Error Rate</span>
              <p className={`font-mono font-medium ${service.errorRate > 1 ? 'text-red-500' : service.errorRate > 0.1 ? 'text-amber-500' : 'text-foreground'}`}>
                {service.errorRate}%
              </p>
            </div>
          </div>

          {/* Expanded Details */}
          <AnimatePresence>
            {expanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="border-t border-border/50 pt-3 mt-1 space-y-2">
                  <div className="grid grid-cols-3 gap-4 text-xs">
                    <div>
                      <span className="text-muted-foreground text-[10px]">Req/sec</span>
                      <p className="font-mono font-medium">{service.requestsPerSec.toLocaleString()}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground text-[10px]">Instances</span>
                      <p className="font-mono font-medium">{service.instances}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground text-[10px]">Uptime</span>
                      <p className="font-mono font-medium">{service.uptime}</p>
                    </div>
                  </div>
                  {service.endpoints && service.endpoints.length > 0 && (
                    <div>
                      <span className="text-[10px] text-muted-foreground">Endpoints</span>
                      <div className="flex flex-wrap gap-1.5 mt-1">
                        {service.endpoints.map((ep, i) => (
                          <Badge key={i} variant="outline" className="text-[9px] font-mono px-1.5 py-0">
                            {ep.method === 'ALL' ? 'ALL' : ep.method} {ep.path}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    Last deploy: {service.lastDeploy}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </CardContent>
      </Card>
    </motion.div>
  )
}

interface ServiceFormData {
  name: string
  displayName: string
  status: string
  framework: string
  port: string
  region: string
  team: string
  description: string
}

const defaultFormData: ServiceFormData = {
  name: '',
  displayName: '',
  status: 'healthy',
  framework: 'Quarkus',
  port: '8080',
  region: 'us-east-1',
  team: 'Engineering',
  description: '',
}

// ─── Service Dependency Data (hardcoded) ─────────────────────────────
const DEPENDENCY_EDGES: Array<{ from: string; to: string }> = [
  { from: 'api-gateway', to: 'auth-service' },
  { from: 'api-gateway', to: 'user-service' },
  { from: 'api-gateway', to: 'search-service' },
  { from: 'payment-service', to: 'auth-service' },
  { from: 'payment-service', to: 'user-service' },
  { from: 'notification-svc', to: 'user-service' },
  { from: 'search-service', to: 'user-service' },
]

function ServiceDependencyGraph({ services }: { services: Service[] }) {
  const [expanded, setExpanded] = useState(false)
  const [hoveredNode, setHoveredNode] = useState<string | null>(null)

  // Build node positions in a circular layout
  const graphNodes = services.map((svc, i) => {
    const total = services.length
    const angle = (2 * Math.PI * i) / total - Math.PI / 2
    const cx = 180
    const cy = 110
    const rx = 140
    const ry = 85
    return {
      id: svc.name,
      x: cx + rx * Math.cos(angle),
      y: cy + ry * Math.sin(angle),
      status: svc.status,
    }
  })

  const nodeMap = new Map(graphNodes.map((n) => [n.id, n]))

  // Get connected nodes for highlighting
  const getConnectedNodes = (nodeId: string) => {
    const connected = new Set<string>()
    DEPENDENCY_EDGES.forEach((e) => {
      if (e.from === nodeId) connected.add(e.to)
      if (e.to === nodeId) connected.add(e.from)
    })
    return connected
  }

  const connectedNodes = hoveredNode ? getConnectedNodes(hoveredNode) : null

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <Card className="border-border/50 bg-card/50 backdrop-blur-sm overflow-hidden">
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full text-left"
        >
          <CardHeader className="pb-3 cursor-pointer hover:bg-muted/20 transition-colors">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Network className="h-4 w-4 text-primary" />
                <CardTitle className="text-sm font-semibold">Service Dependency Graph</CardTitle>
                <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                  {services.length} services
                </Badge>
              </div>
              <motion.div
                animate={{ rotate: expanded ? 180 : 0 }}
                transition={{ duration: 0.2 }}
              >
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              </motion.div>
            </div>
            <CardDescription className="text-xs mt-1">
              Visual map of service dependencies and connections
            </CardDescription>
          </CardHeader>
        </button>
        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden"
            >
              <CardContent className="pt-0 pb-4">
                <div className="rounded-lg border border-border/30 bg-background/50 p-2 overflow-x-auto">
                  <svg
                    width="360"
                    height="220"
                    viewBox="0 0 360 220"
                    className="w-full max-w-[360px] mx-auto"
                  >
                    {/* Edges */}
                    {DEPENDENCY_EDGES.map((edge, i) => {
                      const fromNode = nodeMap.get(edge.from)
                      const toNode = nodeMap.get(edge.to)
                      if (!fromNode || !toNode) return null

                      const isHighlighted =
                        hoveredNode &&
                        (edge.from === hoveredNode || edge.to === hoveredNode)

                      const isDimmed = hoveredNode && !isHighlighted

                      return (
                        <motion.line
                          key={`edge-${i}`}
                          x1={fromNode.x}
                          y1={fromNode.y}
                          x2={toNode.x}
                          y2={toNode.y}
                          stroke={isHighlighted ? '#10b981' : isDimmed ? 'oklch(0.5 0 0 / 0.15)' : 'oklch(0.5 0 0 / 0.25)'}
                          strokeWidth={isHighlighted ? 2 : 1}
                          strokeDasharray={isHighlighted ? 'none' : '4 3'}
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 0.5, delay: i * 0.08 }}
                          style={{ transition: 'stroke 0.2s, stroke-width 0.2s' }}
                        />
                      )
                    })}

                    {/* Nodes */}
                    {graphNodes.map((node, i) => {
                      const isHovered = hoveredNode === node.id
                      const isConnected = connectedNodes?.has(node.id)
                      const isDimmed = hoveredNode && !isHovered && !isConnected

                      const fillColor =
                        node.status === 'healthy'
                          ? '#10b981'
                          : node.status === 'degraded'
                            ? '#f59e0b'
                            : node.status === 'down'
                              ? '#ef4444'
                              : '#94a3b8'

                      return (
                        <g
                          key={node.id}
                          onMouseEnter={() => setHoveredNode(node.id)}
                          onMouseLeave={() => setHoveredNode(null)}
                          className="cursor-pointer"
                          style={{ opacity: isDimmed ? 0.3 : 1, transition: 'opacity 0.2s' }}
                        >
                          {/* Glow ring on hover */}
                          {isHovered && (
                            <motion.circle
                              cx={node.x}
                              cy={node.y}
                              r={22}
                              fill="none"
                              stroke={fillColor}
                              strokeWidth={2}
                              strokeOpacity={0.3}
                              initial={{ r: 18, opacity: 0 }}
                              animate={{ r: 24, opacity: 1 }}
                              transition={{ duration: 0.3 }}
                            />
                          )}

                          {/* Node circle */}
                          <motion.circle
                            cx={node.x}
                            cy={node.y}
                            r={isHovered ? 17 : 15}
                            fill={fillColor}
                            fillOpacity={isHovered ? 0.9 : 0.15}
                            stroke={fillColor}
                            strokeWidth={isHovered ? 2.5 : 1.5}
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ duration: 0.3, delay: 0.1 + i * 0.06, type: 'spring', stiffness: 200 }}
                            style={{ originX: `${node.x}px`, originY: `${node.y}px` }}
                          />

                          {/* Service name label */}
                          <text
                            x={node.x}
                            y={node.y + 1}
                            textAnchor="middle"
                            dominantBaseline="central"
                            className="fill-foreground text-[8px] font-mono font-medium pointer-events-none"
                            style={{ fontSize: '8px' }}
                          >
                            {node.name.length > 10
                              ? node.name.slice(0, 9) + '...'
                              : node.name}
                          </text>
                        </g>
                      )
                    })}
                  </svg>
                </div>

                {/* Legend */}
                <div className="flex flex-wrap items-center gap-4 mt-3 px-1">
                  <div className="flex items-center gap-3 text-[9px] text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <div className="h-2 w-2 rounded-full bg-emerald-500" />
                      <span>Healthy</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="h-2 w-2 rounded-full bg-amber-500" />
                      <span>Degraded</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="h-2 w-2 rounded-full bg-red-500" />
                      <span>Down</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-[9px] text-muted-foreground">
                    <svg width="16" height="1" className="inline-block"><line x1="0" y1="0.5" x2="16" y2="0.5" stroke="oklch(0.5 0 0 / 0.3)" strokeWidth="1" strokeDasharray="3 2" /></svg>
                    <span>Depends on</span>
                  </div>
                </div>

                {/* Dependency details on hover */}
                {hoveredNode && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-2 p-2 rounded-lg bg-muted/30 border border-border/30 text-xs"
                  >
                    <p className="font-mono font-medium">{hoveredNode}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">
                      Connected to:{' '}
                      {DEPENDENCY_EDGES.filter((e) => e.from === hoveredNode || e.to === hoveredNode)
                        .map((e) => (e.from === hoveredNode ? e.to : e.from))
                        .join(', ')}
                    </p>
                  </motion.div>
                )}
              </CardContent>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>
    </motion.div>
  )
}

export function ServicesPage() {
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<Service['status'] | 'all'>('all')

  // CRUD state
  const [crudOpen, setCrudOpen] = useState(false)
  const [crudMode, setCrudMode] = useState<'create' | 'edit' | 'delete'>('create')
  const [selectedService, setSelectedService] = useState<Service | null>(null)
  const [formData, setFormData] = useState<ServiceFormData>(defaultFormData)
  const { toast } = useToast()

  const fetchServices = useCallback(async () => {
    try {
      const res = await fetch('/api/services')
      if (res.ok) {
        const json = await res.json()
        setServices(json)
      } else {
        setServices(fallbackServices)
      }
    } catch {
      setServices(fallbackServices)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchServices()
    const interval = setInterval(fetchServices, 30000)
    return () => clearInterval(interval)
  }, [fetchServices])

  const filteredServices = filter === 'all' ? services : services.filter((s) => s.status === filter)

  const statusCounts = {
    healthy: services.filter((s) => s.status === 'healthy').length,
    degraded: services.filter((s) => s.status === 'degraded').length,
    down: services.filter((s) => s.status === 'down').length,
    maintenance: services.filter((s) => s.status === 'maintenance').length,
  }

  const totalServices = services.length
  const healthyPercent = totalServices > 0 ? Math.round((statusCounts.healthy / totalServices) * 100) : 0

  const handleAdd = () => {
    setFormData(defaultFormData)
    setSelectedService(null)
    setCrudMode('create')
    setCrudOpen(true)
  }

  const handleEdit = (service: Service) => {
    setSelectedService(service)
    setFormData({
      name: service.name,
      displayName: service.name,
      status: service.status,
      framework: service.framework || 'Quarkus',
      port: String(service.port || 8080),
      region: service.region,
      team: service.team || 'Engineering',
      description: service.description || '',
    })
    setCrudMode('edit')
    setCrudOpen(true)
  }

  const handleDelete = (service: Service) => {
    setSelectedService(service)
    setCrudMode('delete')
    setCrudOpen(true)
  }

  const handleSubmit = async () => {
    if (!formData.displayName.trim()) {
      toast({ title: 'Validation Error', description: 'Service name is required', variant: 'destructive' })
      return
    }

    try {
      if (crudMode === 'create') {
        const res = await fetch('/api/services', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        })
        if (!res.ok) throw new Error('Failed to create service')
        toast({ title: 'Service Created', description: `${formData.displayName} has been created successfully` })
      } else if (crudMode === 'edit' && selectedService) {
        const res = await fetch(`/api/services?id=${selectedService.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        })
        if (!res.ok) throw new Error('Failed to update service')
        toast({ title: 'Service Updated', description: `${formData.displayName} has been updated` })
      }
      setCrudOpen(false)
      fetchServices()
    } catch {
      toast({ title: 'Error', description: `Failed to ${crudMode} service`, variant: 'destructive' })
    }
  }

  const handleDeleteConfirm = async () => {
    if (!selectedService) return
    try {
      const res = await fetch(`/api/services?id=${selectedService.id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to delete service')
      toast({ title: 'Service Deleted', description: `${selectedService.name} has been removed` })
      setCrudOpen(false)
      fetchServices()
    } catch {
      toast({ title: 'Error', description: 'Failed to delete service', variant: 'destructive' })
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <Skeleton className="h-8 w-48 mb-1" />
          <Skeleton className="h-4 w-72" />
        </div>
        <Skeleton className="h-24 rounded-xl" />
        <div className="flex gap-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-8 w-24 rounded-lg" />
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-48 rounded-xl" />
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
      className="space-y-6 mesh-gradient-teal"
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-animated-gradient">Services</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Monitor all microservices health and performance
          </p>
        </div>
        <Button size="sm" onClick={handleAdd} className="gap-1.5">
          <Plus className="h-4 w-4" />
          Add Service
        </Button>
      </div>

      {/* Status Summary Banner */}
      <Card className="border-border/50 bg-card/50 backdrop-blur-sm overflow-hidden card-enter">
        <CardContent className="p-0">
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 via-transparent to-amber-500/5 pointer-events-none" />
            <div className="relative flex flex-col sm:flex-row items-center justify-between gap-4 p-5">
              <div className="flex flex-wrap items-center gap-6">
                <div className="text-center sm:text-left">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Total Services</p>
                  <p className="text-3xl font-bold font-mono">
                    <AnimatedCounter value={totalServices} />
                  </p>
                </div>

                <div className="hidden sm:block w-px h-12 bg-border/50" />

                <div className="text-center sm:text-left">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Health Score</p>
                  <div className="flex items-center gap-2">
                    <p className="text-3xl font-bold font-mono text-emerald-500">
                      <AnimatedCounter value={healthyPercent} suffix="%" />
                    </p>
                    <TrendingUp className="h-4 w-4 text-emerald-500" />
                  </div>
                </div>

                <div className="hidden sm:block w-px h-12 bg-border/50" />

                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-emerald-500 status-dot-healthy" />
                    <div className="text-center">
                      <p className="text-lg font-bold font-mono text-emerald-500"><AnimatedCounter value={statusCounts.healthy} /></p>
                      <p className="text-[9px] text-muted-foreground uppercase">Healthy</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-amber-500 status-dot-degraded" />
                    <div className="text-center">
                      <p className="text-lg font-bold font-mono text-amber-500"><AnimatedCounter value={statusCounts.degraded} /></p>
                      <p className="text-[9px] text-muted-foreground uppercase">Degraded</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-red-500 status-dot-down" />
                    <div className="text-center">
                      <p className="text-lg font-bold font-mono text-red-500"><AnimatedCounter value={statusCounts.down} /></p>
                      <p className="text-[9px] text-muted-foreground uppercase">Down</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-slate-400" />
                    <div className="text-center">
                      <p className="text-lg font-bold font-mono text-slate-400"><AnimatedCounter value={statusCounts.maintenance} /></p>
                      <p className="text-[9px] text-muted-foreground uppercase">Maint.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Service Dependency Graph - Collapsible */}
      <ServiceDependencyGraph services={services} />

      {/* Filter Buttons */}
      <div className="data-table-container">
      <div className="flex flex-wrap gap-1.5 p-3">
        {(['all', 'healthy', 'degraded', 'down', 'maintenance'] as const).map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-200 ${
              filter === s
                ? 'bg-primary/15 text-primary border border-primary/30 shadow-sm shadow-primary/10'
                : 'bg-muted/50 text-muted-foreground hover:bg-muted border border-transparent'
            }`}
          >
            {s === 'all' ? `All (${totalServices})` : `${s.charAt(0).toUpperCase() + s.slice(1)} (${statusCounts[s]})`}
          </button>
        ))}
      </div>
      </div>

      {/* Services Tabs */}
      <Tabs defaultValue="services" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="services">
            <Activity className="h-3.5 w-3.5 mr-1.5" />
            Services
          </TabsTrigger>
          <TabsTrigger value="logs">
            <Terminal className="h-3.5 w-3.5 mr-1.5" />
            Logs
          </TabsTrigger>
        </TabsList>
        <TabsContent value="services">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredServices.map((service, index) => (
              <ServiceCard
                key={service.id}
                service={service}
                index={index}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </div>

          {filteredServices.length === 0 && (
            <div className="text-center py-12">
              <p className="text-sm text-muted-foreground">No services matching filter</p>
            </div>
          )}
        </TabsContent>
        <TabsContent value="logs">
          <LogViewer />
        </TabsContent>
      </Tabs>

      {/* CRUD Dialog */}
      <CrudDialog
        open={crudOpen}
        onOpenChange={setCrudOpen}
        title="Service"
        mode={crudMode}
        onSubmit={handleSubmit}
        onDelete={handleDeleteConfirm}
      >
        <div className="grid grid-cols-2 gap-4">
          <FormField label="Service Name" required>
            <Input
              value={formData.displayName}
              onChange={(e) => setFormData((f) => ({ ...f, displayName: e.target.value, name: e.target.value }))}
              placeholder="e.g. api-gateway"
              className="h-8 text-xs"
            />
          </FormField>
          <FormField label="Status">
            <Select value={formData.status} onValueChange={(v) => setFormData((f) => ({ ...f, status: v }))}>
              <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="healthy">Healthy</SelectItem>
                <SelectItem value="degraded">Degraded</SelectItem>
                <SelectItem value="down">Down</SelectItem>
                <SelectItem value="maintenance">Maintenance</SelectItem>
              </SelectContent>
            </Select>
          </FormField>
          <FormField label="Framework">
            <Input
              value={formData.framework}
              onChange={(e) => setFormData((f) => ({ ...f, framework: e.target.value }))}
              placeholder="Quarkus"
              className="h-8 text-xs"
            />
          </FormField>
          <FormField label="Port">
            <Input
              value={formData.port}
              onChange={(e) => setFormData((f) => ({ ...f, port: e.target.value }))}
              placeholder="8080"
              className="h-8 text-xs"
              type="number"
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
          <FormField label="Team">
            <Input
              value={formData.team}
              onChange={(e) => setFormData((f) => ({ ...f, team: e.target.value }))}
              placeholder="Engineering"
              className="h-8 text-xs"
            />
          </FormField>
        </div>
        <FormField label="Description">
          <Input
            value={formData.description}
            onChange={(e) => setFormData((f) => ({ ...f, description: e.target.value }))}
            placeholder="Service description..."
            className="h-8 text-xs"
          />
        </FormField>
      </CrudDialog>
    </motion.div>
  )
}
