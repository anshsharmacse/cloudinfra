'use client'

import { useEffect, useState, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  GitGraph,
  Search,
  ChevronDown,
  ChevronRight,
  Clock,
  Zap,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Server,
  ArrowUpDown,
  Trash2,
  RefreshCw,
  Activity,
  Layers,
  Filter,
  Timer,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { useToast } from '@/hooks/use-toast'

// ── Types ──────────────────────────────────────────────────────────────────

interface Span {
  id: string
  spanId: string
  parentSpanId: string
  serviceName: string
  operationName: string
  status: 'ok' | 'error' | 'timeout'
  duration: number
  kind: string
  startTime: string
  attributes: Record<string, unknown>
}

interface Trace {
  traceId: string
  rootOperation: string
  rootService: string
  duration: number
  spanCount: number
  status: 'ok' | 'error'
  services: string[]
  startTime: string
  spans: Span[]
}

interface Summary {
  totalTraces: number
  errorTraces: number
  okTraces: number
  avgDuration: number
  totalServices: number
  services: string[]
}

interface ServiceStat {
  count: number
  errors: number
  avgDuration: number
}

interface TracesData {
  traces: Trace[]
  summary: Summary
  serviceStats: Record<string, ServiceStat>
}

// ── Helpers ────────────────────────────────────────────────────────────────

function formatDuration(ms: number): string {
  if (ms < 1) return `${Math.round(ms * 1000)}μs`
  if (ms < 1000) return `${Math.round(ms)}ms`
  if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`
  const mins = Math.floor(ms / 60000)
  const secs = Math.round((ms % 60000) / 1000)
  return `${mins}m ${secs}s`
}

function formatTimeAgo(isoString: string): string {
  const date = new Date(isoString)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  return `${days}d ago`
}

function formatTime(isoString: string): string {
  const date = new Date(isoString)
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })
}

const statusColors: Record<string, { bg: string; text: string; border: string; bar: string }> = {
  ok: {
    bg: 'bg-emerald-500/10',
    text: 'text-emerald-500',
    border: 'border-emerald-500/20',
    bar: 'bg-emerald-500/80',
  },
  error: {
    bg: 'bg-red-500/10',
    text: 'text-red-500',
    border: 'border-red-500/20',
    bar: 'bg-red-500/80',
  },
  timeout: {
    bg: 'bg-amber-500/10',
    text: 'text-amber-500',
    border: 'border-amber-500/20',
    bar: 'bg-amber-500/80',
  },
}

const kindIcons: Record<string, { icon: React.ElementType; label: string; color: string }> = {
  SERVER: { icon: Server, label: 'Server', color: 'text-violet-500' },
  CLIENT: { icon: ArrowUpRight, label: 'Client', color: 'text-sky-500' },
  PRODUCER: { icon: ArrowUpRight, label: 'Producer', color: 'text-orange-500' },
  CONSUMER: { icon: ArrowDownRight, label: 'Consumer', color: 'text-pink-500' },
  INTERNAL: { icon: Minus, label: 'Internal', color: 'text-muted-foreground' },
}

// ── Sub-components ─────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: string }) {
  const colors = statusColors[status] || statusColors.ok
  const labels: Record<string, string> = {
    ok: 'OK',
    error: 'Error',
    timeout: 'Timeout',
  }
  return (
    <Badge variant="outline" className={`text-[10px] font-semibold ${colors.bg} ${colors.text} ${colors.border}`}>
      {labels[status] || status}
    </Badge>
  )
}

function TraceStatusIcon({ status }: { status: string }) {
  switch (status) {
    case 'error':
      return <XCircle className="h-4 w-4 text-red-500" />
    case 'timeout':
      return <AlertTriangle className="h-4 w-4 text-amber-500" />
    default:
      return <CheckCircle2 className="h-4 w-4 text-emerald-500" />
  }
}

function KindIcon({ kind }: { kind: string }) {
  const config = kindIcons[kind] || kindIcons.INTERNAL
  const Icon = config.icon
  return (
    <div className="flex items-center gap-1" title={config.label}>
      <Icon className={`h-3 w-3 ${config.color}`} />
      <span className="text-[9px] text-muted-foreground hidden lg:inline">{config.label}</span>
    </div>
  )
}

// ── Waterfall Span Row ─────────────────────────────────────────────────────

interface WaterfallSpanProps {
  span: Span
  rootDuration: number
  traceStartTime: number
  depth: number
  isLast: boolean
}

function WaterfallSpan({ span, rootDuration, traceStartTime, depth, isLast }: WaterfallSpanProps) {
  const colors = statusColors[span.status] || statusColors.ok
  const spanStart = new Date(span.startTime).getTime() - traceStartTime
  const barStartPct = rootDuration > 0 ? Math.max(0, (spanStart / rootDuration) * 100) : 0
  const barWidthPct = rootDuration > 0 ? Math.max(2, (span.duration / rootDuration) * 100) : 0

  return (
    <div className="group relative flex items-center gap-2 py-[3px] hover:bg-muted/20 rounded px-2 -mx-2 transition-colors">
      {/* Depth indent + tree lines */}
      <div className="flex items-center shrink-0" style={{ width: `${depth * 24 + 120}px` }}>
        {/* Service name truncated */}
        <span className="text-[10px] font-mono text-muted-foreground truncate max-w-[100px] shrink-0">
          {span.serviceName.replace(/-service$/, '').replace(/-svc$/, '')}
        </span>
      </div>

      {/* Operation + kind */}
      <div className="flex items-center gap-2 shrink-0 min-w-0 flex-1">
        <KindIcon kind={span.kind} />
        <span className="text-xs font-mono truncate">{span.operationName}</span>
        <StatusBadge status={span.status} />
      </div>

      {/* Duration label */}
      <span className="text-[10px] font-mono text-muted-foreground shrink-0 w-16 text-right">
        {formatDuration(span.duration)}
      </span>

      {/* Waterfall bar */}
      <div className="relative h-5 flex-1 min-w-[120px] max-w-[400px] bg-muted/30 rounded-sm overflow-hidden">
        <div
          className={`absolute top-0.5 bottom-0.5 rounded-sm ${colors.bar} group-hover:opacity-90 transition-all`}
          style={{
            left: `${barStartPct}%`,
            width: `${barWidthPct}%`,
          }}
        />
      </div>
    </div>
  )
}

// ── Waterfall View ─────────────────────────────────────────────────────────

interface WaterfallViewProps {
  spans: Span[]
  rootDuration: number
}

function WaterfallView({ spans, rootDuration }: WaterfallViewProps) {
  // Build depth map
  const spanDepthMap = useMemo(() => {
    const depthMap: Record<string, number> = {}
    const childrenMap: Record<string, string[]> = {}

    spans.forEach((s) => {
      if (s.parentSpanId) {
        if (!childrenMap[s.parentSpanId]) childrenMap[s.parentSpanId] = []
        childrenMap[s.parentSpanId].push(s.spanId)
      }
    })

    function getDepth(spanId: string): number {
      if (depthMap[spanId] !== undefined) return depthMap[spanId]
      const span = spans.find((s) => s.spanId === spanId)
      if (!span || !span.parentSpanId) {
        depthMap[spanId] = 0
        return 0
      }
      const parentDepth = getDepth(span.parentSpanId)
      depthMap[spanId] = parentDepth + 1
      return depthMap[spanId]
    }

    spans.forEach((s) => getDepth(s.spanId))
    return depthMap
  }, [spans])

  const traceStartTime = Math.min(...spans.map((s) => new Date(s.startTime).getTime()))

  // Scale bar widths: use max of rootDuration for good visualization
  const maxDuration = Math.max(rootDuration, ...spans.map((s) => s.duration))

  return (
    <div className="mt-3 rounded-lg border border-border/30 bg-muted/10 p-3 overflow-x-auto">
      {/* Timeline header */}
      <div className="flex items-center gap-2 mb-2 px-2">
        <div style={{ width: '120px' }}>
          <span className="text-[9px] text-muted-foreground uppercase tracking-wider font-semibold">Service</span>
        </div>
        <div className="flex-1 min-w-0">
          <span className="text-[9px] text-muted-foreground uppercase tracking-wider font-semibold">Operation</span>
        </div>
        <div className="w-16 text-right">
          <span className="text-[9px] text-muted-foreground uppercase tracking-wider font-semibold">Time</span>
        </div>
        <div className="relative h-4 flex-1 min-w-[120px] max-w-[400px] bg-muted/20 rounded-sm">
          <div className="absolute inset-0 flex items-center justify-between px-1">
            <span className="text-[8px] text-muted-foreground/50 font-mono">0ms</span>
            <span className="text-[8px] text-muted-foreground/50 font-mono">{formatDuration(rootDuration)}</span>
          </div>
        </div>
      </div>

      <Separator className="mb-1 opacity-30" />

      {/* Span rows */}
      <div className="space-y-0">
        {spans.map((span, index) => (
          <WaterfallSpanRow
            key={span.spanId}
            span={span}
            rootDuration={maxDuration}
            traceStartTime={traceStartTime}
            depth={spanDepthMap[span.spanId] || 0}
            isLast={index === spans.length - 1}
          />
        ))}
      </div>
    </div>
  )
}

// Wrapper to use maxDuration from parent
function WaterfallSpanRow({
  span,
  rootDuration,
  traceStartTime,
  depth,
  isLast,
}: {
  span: Span
  rootDuration: number
  traceStartTime: number
  depth: number
  isLast: boolean
}) {
  const colors = statusColors[span.status] || statusColors.ok
  const spanStart = new Date(span.startTime).getTime() - traceStartTime
  const barStartPct = rootDuration > 0 ? Math.max(0, (spanStart / rootDuration) * 100) : 0
  const barWidthPct = rootDuration > 0 ? Math.max(2, (span.duration / rootDuration) * 100) : 0

  const kindConfig = kindIcons[span.kind] || kindIcons.INTERNAL
  const KindIconComp = kindConfig.icon

  return (
    <div className="group relative flex items-center gap-2 py-[3px] hover:bg-muted/30 rounded px-2 -mx-2 transition-colors">
      {/* Depth indent */}
      <div className="shrink-0 flex items-center" style={{ paddingLeft: `${depth * 20}px`, width: `${depth * 20 + 120}px` }}>
        {depth > 0 && (
          <div className="flex items-center mr-1">
            <ChevronRight className={`h-3 w-3 text-muted-foreground/40 ${depth > 1 ? '-rotate-90' : ''}`} />
          </div>
        )}
        <span className="text-[10px] font-mono text-muted-foreground truncate">
          {span.serviceName}
        </span>
      </div>

      {/* Operation + kind + status */}
      <div className="flex items-center gap-2 shrink-0 min-w-0 flex-1">
        <div className="flex items-center gap-1 shrink-0" title={kindConfig.label}>
          <KindIconComp className={`h-3 w-3 ${kindConfig.color}`} />
        </div>
        <span className="text-xs font-mono truncate text-foreground/90">{span.operationName}</span>
        {span.status !== 'ok' && <StatusBadge status={span.status} />}
      </div>

      {/* Duration */}
      <span className={`text-[10px] font-mono shrink-0 w-16 text-right ${span.status === 'error' ? 'text-red-500' : span.status === 'timeout' ? 'text-amber-500' : 'text-muted-foreground'}`}>
        {formatDuration(span.duration)}
      </span>

      {/* Waterfall bar */}
      <div className="relative h-5 flex-1 min-w-[120px] max-w-[400px] bg-muted/20 rounded-sm overflow-hidden">
        <motion.div
          className={`absolute top-0.5 bottom-0.5 rounded-sm ${colors.bar}`}
          style={{
            left: `${barStartPct}%`,
            width: `${barWidthPct}%`,
          }}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.5, delay: depth * 0.08, ease: 'easeOut' }}
          title={`${span.operationName}: ${formatDuration(span.duration)} (${formatDuration(spanStart)} from start)`}
        />
      </div>
    </div>
  )
}

// ── Trace Card (Collapsible) ───────────────────────────────────────────────

interface TraceCardProps {
  trace: Trace
  index: number
  onDelete: (traceId: string) => void
}

function TraceCard({ trace, index, onDelete }: TraceCardProps) {
  const [open, setOpen] = useState(false)
  const isError = trace.status === 'error'

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: index * 0.04 }}
    >
      <Collapsible open={open} onOpenChange={setOpen}>
        <Card className={`border-border/50 bg-card/50 backdrop-blur-sm hover:border-border/80 transition-all card-hover-transition ${isError ? 'border-red-500/20' : ''}`}>
          <CollapsibleTrigger asChild>
            <button className="w-full text-left">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  {/* Expand icon */}
                  <div className="mt-0.5 shrink-0">
                    <motion.div
                      animate={{ rotate: open ? 90 : 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    </motion.div>
                  </div>

                  {/* Status icon */}
                  <div className="mt-0.5 shrink-0">
                    <TraceStatusIcon status={trace.status} />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap min-w-0">
                        <h3 className="text-sm font-semibold font-mono truncate">{trace.rootOperation}</h3>
                        <StatusBadge status={trace.status} />
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                          <Timer className="h-3 w-3" />
                          <span className="font-mono">{formatDuration(trace.duration)}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                          <Layers className="h-3 w-3" />
                          <span>{trace.spanCount} spans</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          <span>{formatTimeAgo(trace.startTime)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      <code className="text-[10px] text-muted-foreground font-mono bg-muted/50 px-1.5 py-0.5 rounded">
                        {trace.traceId}
                      </code>
                      <Separator orientation="vertical" className="h-3" />
                      <span className="text-[10px] text-muted-foreground">{trace.rootService}</span>
                      <Separator orientation="vertical" className="h-3" />
                      <span className="text-[9px] text-muted-foreground">{formatTime(trace.startTime)}</span>
                    </div>

                    {/* Service badges */}
                    <div className="flex flex-wrap gap-1">
                      {trace.services.map((svc) => (
                        <Badge key={svc} variant="outline" className="text-[9px] font-mono px-1.5 py-0 bg-muted/30 border-border/30 text-muted-foreground">
                          <Server className="h-2.5 w-2.5 mr-0.5" />
                          {svc}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Delete button */}
                  <div className="card-actions-hidden shrink-0">
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        onDelete(trace.traceId)
                      }}
                      className="p-1.5 rounded-md bg-muted/60 hover:bg-red-500/15 text-muted-foreground hover:text-red-500 transition-all"
                      aria-label="Delete trace"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </CardContent>
            </button>
          </CollapsibleTrigger>

          <AnimatePresence>
            {open && (
              <CollapsibleContent forceMount>
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: 'easeInOut' }}
                  className="overflow-hidden"
                >
                  <div className="px-4 pb-4">
                    <Separator className="mb-3 opacity-40" />
                    <WaterfallView spans={trace.spans} rootDuration={trace.duration} />
                  </div>
                </motion.div>
              </CollapsibleContent>
            )}
          </AnimatePresence>
        </Card>
      </Collapsible>
    </motion.div>
  )
}

// ── Service Performance Table ──────────────────────────────────────────────

interface ServiceTableProps {
  serviceStats: Record<string, ServiceStat>
  summary: Summary
}

type SortKey = 'name' | 'count' | 'errors' | 'errorPct' | 'avgDuration'

function SortHeader({ label, sortField, activeSortKey, onSort }: { label: string; sortField: SortKey; activeSortKey: SortKey; onSort: (key: SortKey) => void }) {
  return (
    <button
      onClick={() => onSort(sortField)}
      className="flex items-center gap-1 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider hover:text-foreground transition-colors"
    >
      {label}
      <ArrowUpDown className={`h-3 w-3 ${activeSortKey === sortField ? 'text-foreground' : 'text-muted-foreground/40'}`} />
    </button>
  )
}

function ServicePerformanceTable({ serviceStats, summary }: ServiceTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('count')
  const [sortAsc, setSortAsc] = useState(false)

  const maxAvgDuration = useMemo(() => {
    return Math.max(...Object.values(serviceStats).map((s) => s.avgDuration), 1)
  }, [serviceStats])

  const sortedServices = useMemo(() => {
    const entries = Object.entries(serviceStats)
    return entries.sort((a, b) => {
      let comparison = 0
      switch (sortKey) {
        case 'name':
          comparison = a[0].localeCompare(b[0])
          break
        case 'count':
          comparison = a[1].count - b[1].count
          break
        case 'errors':
          comparison = a[1].errors - b[1].errors
          break
        case 'errorPct': {
          const pctA = a[1].count > 0 ? (a[1].errors / a[1].count) * 100 : 0
          const pctB = b[1].count > 0 ? (b[1].errors / b[1].count) * 100 : 0
          comparison = pctA - pctB
          break
        }
        case 'avgDuration':
          comparison = a[1].avgDuration - b[1].avgDuration
          break
      }
      return sortAsc ? comparison : -comparison
    })
  }, [serviceStats, sortKey, sortAsc])

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc(!sortAsc)
    } else {
      setSortKey(key)
      setSortAsc(false)
    }
  }

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-500/10 border border-violet-500/20">
              <Activity className="h-4 w-4 text-violet-500" />
            </div>
            <div>
              <CardTitle className="text-sm font-semibold">Service Performance</CardTitle>
              <CardDescription className="text-xs">{summary.totalServices} services participating in traces</CardDescription>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        {/* Table header */}
        <div className="flex items-center gap-4 pb-2 border-b border-border/30 px-2">
          <div className="min-w-[130px]">
            <SortHeader label="Service" sortField="name" activeSortKey={sortKey} onSort={handleSort} />
          </div>
          <div className="w-16 text-right">
            <SortHeader label="Traces" sortField="count" activeSortKey={sortKey} onSort={handleSort} />
          </div>
          <div className="w-14 text-right">
            <SortHeader label="Errors" sortField="errors" activeSortKey={sortKey} onSort={handleSort} />
          </div>
          <div className="w-14 text-right">
            <SortHeader label="Err %" sortField="errorPct" activeSortKey={sortKey} onSort={handleSort} />
          </div>
          <div className="flex-1 min-w-[140px]">
            <SortHeader label="Avg Duration" sortField="avgDuration" activeSortKey={sortKey} onSort={handleSort} />
          </div>
        </div>

        {/* Table body */}
        <div className="max-h-64 overflow-y-auto custom-scrollbar">
          {sortedServices.map(([name, stats]) => {
            const errorPct = stats.count > 0 ? (stats.errors / stats.count) * 100 : 0
            const barPct = maxAvgDuration > 0 ? (stats.avgDuration / maxAvgDuration) * 100 : 0
            const isHighError = errorPct > 10

            return (
              <div
                key={name}
                className="flex items-center gap-4 py-2.5 px-2 border-b border-border/10 last:border-0 hover:bg-muted/20 rounded transition-colors"
              >
                <div className="min-w-[130px]">
                  <span className="text-xs font-mono font-medium">{name}</span>
                </div>
                <div className="w-16 text-right">
                  <span className="text-xs font-mono text-muted-foreground">{stats.count}</span>
                </div>
                <div className="w-14 text-right">
                  <span className={`text-xs font-mono ${stats.errors > 0 ? 'text-red-500 font-semibold' : 'text-muted-foreground'}`}>
                    {stats.errors}
                  </span>
                </div>
                <div className="w-14 text-right">
                  <span className={`text-xs font-mono ${isHighError ? 'text-red-500 font-semibold' : 'text-emerald-500'}`}>
                    {errorPct.toFixed(0)}%
                  </span>
                </div>
                <div className="flex-1 min-w-[140px]">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 bg-muted/30 rounded-full overflow-hidden">
                      <motion.div
                        className={`h-full rounded-full ${
                          stats.avgDuration > 200 ? 'bg-red-500/60' :
                          stats.avgDuration > 100 ? 'bg-amber-500/60' :
                          'bg-emerald-500/60'
                        }`}
                        style={{ width: `${barPct}%` }}
                        initial={{ width: 0 }}
                        animate={{ width: `${barPct}%` }}
                        transition={{ duration: 0.6, ease: 'easeOut' }}
                      />
                    </div>
                    <span className="text-[10px] font-mono text-muted-foreground w-14 text-right shrink-0">
                      {formatDuration(stats.avgDuration)}
                    </span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}

// ── Main TracesPage ────────────────────────────────────────────────────────

export function TracesPage() {
  const [data, setData] = useState<TracesData | null>(null)
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState<'all' | 'ok' | 'error' | 'timeout'>('all')
  const [serviceFilter, setServiceFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; traceId?: string; all?: boolean }>({
    open: false,
  })

  const { toast } = useToast()

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch('/api/traces')
      if (res.ok) {
        const json = await res.json()
        setData(json)
      }
    } catch {
      toast({ title: 'Error', description: 'Failed to fetch traces', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }, [toast])

  useEffect(() => {
    fetchData()
    const interval = setInterval(fetchData, 30000)
    return () => clearInterval(interval)
  }, [fetchData])

  const traces = data?.traces || []
  const summary = data?.summary || {
    totalTraces: 0,
    errorTraces: 0,
    okTraces: 0,
    avgDuration: 0,
    totalServices: 0,
    services: [],
  }
  const serviceStats = data?.serviceStats || {}

  const filteredTraces = useMemo(() => {
    return traces.filter((t) => {
      // Status filter - check at trace level
      const matchesStatus = statusFilter === 'all' || t.status === statusFilter
        || (statusFilter === 'timeout' && t.spans.some(s => s.status === 'timeout'))
        || (statusFilter === 'error' && t.status === 'error')

      // Service filter
      const matchesService = serviceFilter === 'all' || t.services.includes(serviceFilter)

      // Search
      const matchesSearch = search === '' ||
        t.traceId.toLowerCase().includes(search.toLowerCase()) ||
        t.rootOperation.toLowerCase().includes(search.toLowerCase()) ||
        t.rootService.toLowerCase().includes(search.toLowerCase())

      return matchesStatus && matchesService && matchesSearch
    })
  }, [traces, statusFilter, serviceFilter, search])

  const errorRate = summary.totalTraces > 0
    ? ((summary.errorTraces / summary.totalTraces) * 100).toFixed(1)
    : '0'

  const handleDeleteTrace = async (traceId: string) => {
    try {
      const res = await fetch(`/api/traces?traceId=${encodeURIComponent(traceId)}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to delete')
      toast({ title: 'Trace Deleted', description: `Trace ${traceId} deleted successfully` })
      fetchData()
    } catch {
      toast({ title: 'Error', description: 'Failed to delete trace', variant: 'destructive' })
    }
    setDeleteDialog({ open: false })
  }

  const handleDeleteAll = async () => {
    try {
      // Delete all traces by deleting spans for each trace
      const traceIds = traces.map((t) => t.traceId)
      await Promise.all(
        traceIds.map((id) =>
          fetch(`/api/traces?traceId=${encodeURIComponent(id)}`, { method: 'DELETE' })
        )
      )
      toast({ title: 'All Traces Deleted', description: `${traceIds.length} traces deleted` })
      fetchData()
    } catch {
      toast({ title: 'Error', description: 'Failed to delete traces', variant: 'destructive' })
    }
    setDeleteDialog({ open: false })
  }

  // ── Loading State ─────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <Skeleton className="h-8 w-56 mb-1" />
          <Skeleton className="h-4 w-80" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-64 rounded-xl" />
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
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
      className="space-y-6 page-accent-traces"
    >
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-animated-gradient">Distributed Traces</h1>
          <p className="text-sm text-muted-foreground mt-1">
            OpenTelemetry trace visualization and analysis across microservices
          </p>
        </div>
        <div className="flex items-center gap-2">
          {traces.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              className="h-8 text-[10px] gap-1.5 text-red-500 border-red-500/30 hover:bg-red-500/10"
              onClick={() => setDeleteDialog({ open: true, all: true })}
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear All
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            className="h-8 text-[10px] gap-1.5"
            onClick={() => {
              setLoading(true)
              fetchData()
            }}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </Button>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
        >
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm card-hover-transition">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-muted-foreground">Total Traces</p>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/10 border border-sky-500/20">
                  <GitGraph className="h-4 w-4 text-sky-500" />
                </div>
              </div>
              <p className="text-2xl font-bold font-mono">{summary.totalTraces}</p>
              <p className="text-[10px] text-muted-foreground mt-1">
                {summary.okTraces} ok, {summary.errorTraces} errors
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm card-hover-transition">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-muted-foreground">Error Rate</p>
                <div className={`flex h-8 w-8 items-center justify-center rounded-lg border ${
                  Number(errorRate) > 10 ? 'bg-red-500/10 border-red-500/20' : 'bg-emerald-500/10 border-emerald-500/20'
                }`}>
                  <XCircle className={`h-4 w-4 ${Number(errorRate) > 10 ? 'text-red-500' : 'text-emerald-500'}`} />
                </div>
              </div>
              <p className={`text-2xl font-bold font-mono ${Number(errorRate) > 10 ? 'text-red-500' : 'text-emerald-500'}`}>
                {errorRate}%
              </p>
              <p className="text-[10px] text-muted-foreground mt-1">
                {summary.errorTraces} of {summary.totalTraces} traces
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
        >
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm card-hover-transition">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-muted-foreground">Avg Duration</p>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 border border-amber-500/20">
                  <Zap className="h-4 w-4 text-amber-500" />
                </div>
              </div>
              <p className="text-2xl font-bold font-mono">{formatDuration(summary.avgDuration)}</p>
              <p className="text-[10px] text-muted-foreground mt-1">
                Across all traces
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm card-hover-transition">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-muted-foreground">Services</p>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-500/10 border border-violet-500/20">
                  <Layers className="h-4 w-4 text-violet-500" />
                </div>
              </div>
              <p className="text-2xl font-bold font-mono">{summary.totalServices}</p>
              <p className="text-[10px] text-muted-foreground mt-1">
                Participating services
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Service Performance Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.25 }}
      >
        <ServicePerformanceTable serviceStats={serviceStats} summary={summary} />
      </motion.div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by trace ID or operation..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-9 text-xs"
          />
        </div>
        <div className="flex gap-1.5">
          {(['all', 'ok', 'error', 'timeout'] as const).map((s) => (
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
        <Separator orientation="vertical" className="hidden sm:block h-9" />
        <Select value={serviceFilter} onValueChange={setServiceFilter}>
          <SelectTrigger className="h-9 w-[160px] text-xs">
            <Filter className="h-3.5 w-3.5 mr-1.5 text-muted-foreground" />
            <SelectValue placeholder="All Services" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Services</SelectItem>
            {summary.services.map((svc) => (
              <SelectItem key={svc} value={svc}>{svc}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Trace List */}
      <div className="space-y-3">
        {filteredTraces.map((trace, index) => (
          <TraceCard
            key={trace.traceId}
            trace={trace}
            index={index}
            onDelete={(traceId) => setDeleteDialog({ open: true, traceId })}
          />
        ))}
      </div>

      {filteredTraces.length === 0 && (
        <div className="text-center py-12">
          <GitGraph className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">
            {traces.length === 0 ? 'No traces found' : 'No traces matching your filters'}
          </p>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog({ open })}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {deleteDialog.all ? 'Delete All Traces' : 'Delete Trace'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {deleteDialog.all
                ? 'This will permanently delete all traces and their span data. This action cannot be undone.'
                : `This will permanently delete trace "${deleteDialog.traceId}" and all its spans. This action cannot be undone.`
              }
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deleteDialog.all) {
                  handleDeleteAll()
                } else if (deleteDialog.traceId) {
                  handleDeleteTrace(deleteDialog.traceId)
                }
              }}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </motion.div>
  )
}
