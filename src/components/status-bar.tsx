'use client'

import { useState, useEffect, useMemo, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Wifi,
  Clock,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Gauge,
  Zap,
  ArrowUpRight,
  ArrowDownRight,
  SignalHigh,
  SignalMedium,
  SignalLow,
} from 'lucide-react'
import { Link2 } from 'lucide-react'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { useAppStore } from '@/lib/store'

type SystemHealth = 'operational' | 'degraded' | 'critical'

function getHealthFromServices(services: Array<{ status: string }>): SystemHealth {
  const down = services.filter((s) => s.status === 'down').length
  const degraded = services.filter((s) => s.status === 'degraded').length
  if (down > 0) return 'critical'
  if (degraded > 0) return 'degraded'
  return 'operational'
}

type ConnectionQuality = 'excellent' | 'good' | 'degraded'

interface SparklineData {
  value: number
}

const healthConfig: Record<SystemHealth, { label: string; color: string; bgColor: string; icon: React.ElementType }> = {
  operational: { label: 'All Systems Operational', color: 'text-emerald-500', bgColor: 'bg-emerald-500', icon: CheckCircle2 },
  degraded: { label: 'Partial Service Degradation', color: 'text-amber-500', bgColor: 'bg-amber-500', icon: AlertTriangle },
  critical: { label: 'Service Outage Detected', color: 'text-red-500', bgColor: 'bg-red-500', icon: XCircle },
}

const qualityConfig: Record<ConnectionQuality, { color: string; bgColor: string; label: string; icon: React.ElementType }> = {
  excellent: { color: 'text-emerald-500', bgColor: 'bg-emerald-500', label: 'Excellent', icon: SignalHigh },
  good: { color: 'text-amber-500', bgColor: 'bg-amber-500', label: 'Good', icon: SignalMedium },
  degraded: { color: 'text-red-500', bgColor: 'bg-red-500', label: 'Degraded', icon: SignalLow },
}

function MiniSparkline({ data, color, height = 20, width = 60 }: { data: SparklineData[]; color: string; height?: number; width?: number }) {
  if (!data || data.length < 2) return null
  const maxVal = Math.max(...data.map((d) => d.value))
  const minVal = Math.min(...data.map((d) => d.value))
  const range = maxVal - minVal || 1
  const points = data.map((d, i) => {
    const x = (i / (data.length - 1)) * width
    const y = height - ((d.value - minVal) / range) * (height - 2) - 1
    return `${x},${y}`
  }).join(' ')

  const areaPoints = `0,${height} ${points} ${width},${height}`

  return (
    <svg width={width} height={height} className="shrink-0">
      <polygon
        points={areaPoints}
        fill={color}
        opacity={0.15}
      />
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function StatusMetric({
  icon: Icon,
  iconColor,
  label,
  value,
  subValue,
  trend,
  tooltip,
}: {
  icon: React.ElementType
  iconColor: string
  label: string
  value: string
  subValue?: string
  trend?: 'up' | 'down' | 'neutral'
  tooltip: string
}) {
  return (
    <Tooltip delayDuration={300}>
      <TooltipTrigger asChild>
        <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground cursor-default hover:text-foreground transition-colors">
          <Icon className={`h-3 w-3 ${iconColor}`} />
          <span className="font-mono font-medium">{value}</span>
          {subValue && <span className="hidden lg:inline">{subValue}</span>}
          {trend === 'up' && <ArrowUpRight className="h-2.5 w-2.5 text-emerald-500" />}
          {trend === 'down' && <ArrowDownRight className="h-2.5 w-2.5 text-red-500" />}
        </div>
      </TooltipTrigger>
      <TooltipContent side="top" className="text-xs">
        <p className="font-medium">{label}</p>
        <p className="text-muted-foreground">{tooltip}</p>
      </TooltipContent>
    </Tooltip>
  )
}

export function StatusBar() {
  const { refreshCounter, setShortcutsOpen } = useAppStore()
  const [health, setHealth] = useState<SystemHealth>('operational')
  const [connections, setConnections] = useState(2847)
  const [lastRefresh, setLastRefresh] = useState(new Date())
  const [avgResponseTime, setAvgResponseTime] = useState(42)
  const [errorRate, setErrorRate] = useState(0.12)
  const [uptime, setUptime] = useState(99.97)
  const [connectionQuality, setConnectionQuality] = useState<ConnectionQuality>('excellent')
  const sparklineRef = useRef<number[]>([])
  const prevConnectionsRef = useRef(connections)

  useEffect(() => {
    const fetchHealth = async () => {
      try {
        const res = await fetch('/api/services')
        if (res.ok) {
          const services = await res.json()
          setHealth(getHealthFromServices(services))
        }
      } catch {
        // keep current
      }
      setLastRefresh(new Date())
      const newConnections = Math.floor(2800 + Math.random() * 300)
      setConnections(newConnections)

      // Update connection quality based on error rate
      const newErrorRate = Math.random() < 0.9 ? 0.05 + Math.random() * 0.3 : 1.5 + Math.random() * 2
      setErrorRate(newErrorRate)
      if (newErrorRate < 0.3) setConnectionQuality('excellent')
      else if (newErrorRate < 1) setConnectionQuality('good')
      else setConnectionQuality('degraded')

      setAvgResponseTime(Math.round(30 + Math.random() * 40))
      setUptime(99.9 + Math.random() * 0.09)

      // Update sparkline data
      sparklineRef.current = [...sparklineRef.current.slice(-11), newConnections]
      prevConnectionsRef.current = newConnections
    }
    fetchHealth()
    const interval = setInterval(fetchHealth, 15000)
    return () => clearInterval(interval)
  }, [refreshCounter])

  const config = healthConfig[health]
  const quality = qualityConfig[connectionQuality]

  const timeSinceRefresh = useMemo(() => {
    const diff = Math.floor((Date.now() - lastRefresh.getTime()) / 1000)
    if (diff < 5) return 'just now'
    if (diff < 60) return `${diff}s ago`
    return `${Math.floor(diff / 60)}m ago`
  }, [lastRefresh, refreshCounter])

  const sparklineData = useMemo(
    () => sparklineRef.current.map((v) => ({ value: v })),
    [connections, refreshCounter]
  )

  const trendDirection = connections >= prevConnectionsRef.current ? 'up' : 'down'

  return (
    <div className="relative border-t border-border/20 status-bar-glass">
      {/* Glowing separator line at top */}
      <div className="absolute top-0 left-0 right-0 h-px status-bar-glow-line" />
      {/* Enhanced glassmorphism gradient background */}
      <div className="absolute inset-0 bg-gradient-to-r from-muted/40 via-background/60 to-muted/40 dark:from-muted/30 dark:via-background/40 dark:to-muted/30 backdrop-blur-xl pointer-events-none" />
      {/* Subtle noise texture overlay for depth */}
      <div className="absolute inset-0 opacity-[0.02] pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)', backgroundSize: '16px 16px' }} />
      <div className="relative flex items-center justify-between px-4 py-2 max-w-[1600px] mx-auto">
        {/* Left side: Health status + sparkline */}
        <div className="flex items-center gap-3 min-w-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={health}
              initial={{ scale: 1.1, opacity: 0.5 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.3 }}
              className="flex items-center gap-2 shrink-0"
            >
              <Tooltip delayDuration={300}>
                <TooltipTrigger asChild>
                  <div className="flex items-center gap-2 cursor-default">
                    <div className={`h-2 w-2 rounded-full ${config.bgColor} ${health === 'operational' ? 'status-dot-healthy' : health === 'degraded' ? 'status-dot-degraded' : 'status-dot-down'} ring-2 ring-offset-1 ring-offset-background ${health === 'operational' ? 'ring-emerald-500/20 dark:ring-emerald-500/30' : 'ring-red-500/20 dark:ring-red-500/30'}`} />
                    <span className={`text-[11px] font-medium ${config.color} hidden sm:inline`}>{config.label}</span>
                  </div>
                </TooltipTrigger>
                <TooltipContent side="top" className="text-xs">
                  <p className="font-medium">System Health</p>
                  <p className="text-muted-foreground">{config.label}</p>
                </TooltipContent>
              </Tooltip>
            </motion.div>
          </AnimatePresence>

          {/* Mini sparkline for request volume */}
          <div className="hidden md:flex items-center gap-2">
            <MiniSparkline
              data={sparklineData}
              color={connectionQuality === 'excellent' ? '#10b981' : connectionQuality === 'good' ? '#f59e0b' : '#ef4444'}
              height={16}
              width={50}
            />
          </div>

          {/* Pulsing connection status indicator with breathing dot */}
          <div className="hidden lg:flex items-center gap-1">
            <Tooltip delayDuration={300}>
              <TooltipTrigger asChild>
                <div className="flex items-center gap-1.5 cursor-default px-2.5 py-1 rounded-full bg-emerald-500/5 dark:bg-emerald-500/10 border border-emerald-500/15 transition-colors hover:border-emerald-500/30 hover:bg-emerald-500/10 dark:hover:bg-emerald-500/15">
                  <div className="relative flex items-center justify-center">
                    <div className={`h-2 w-2 rounded-full ${quality.bgColor} breathing-dot`} />
                    <div className={`absolute h-2 w-2 rounded-full ${quality.bgColor} status-ping-outer`} />
                  </div>
                  <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 tracking-wide">Connected</span>
                </div>
              </TooltipTrigger>
              <TooltipContent side="top" className="text-xs">
                <p className="font-medium">Connection Quality</p>
                <p className="text-muted-foreground">{quality.label} — Latency {avgResponseTime}ms avg</p>
              </TooltipContent>
            </Tooltip>
          </div>
        </div>

        {/* Right side: Metrics */}
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="hidden xs:flex items-center gap-3 sm:gap-4">
            <StatusMetric
              icon={Wifi}
              iconColor="text-emerald-500"
              label="Active Connections"
              value={connections.toLocaleString()}
              subValue="conn"
              trend={trendDirection}
              tooltip="Currently active WebSocket and HTTP connections"
            />

            <StatusMetric
              icon={Gauge}
              iconColor={avgResponseTime < 50 ? 'text-emerald-500' : avgResponseTime < 100 ? 'text-amber-500' : 'text-red-500'}
              label="Avg Response Time"
              value={`${avgResponseTime}ms`}
              tooltip={`Average API response time across all services`}
            />

            <StatusMetric
              icon={Zap}
              iconColor={errorRate < 0.3 ? 'text-emerald-500' : errorRate < 1 ? 'text-amber-500' : 'text-red-500'}
              label="Error Rate"
              value={`${errorRate.toFixed(2)}%`}
              tooltip="Percentage of requests returning errors"
            />

            <StatusMetric
              icon={CheckCircle2}
              iconColor="text-emerald-500"
              label="Uptime"
              value={`${uptime.toFixed(2)}%`}
              tooltip="Overall system uptime over the last 30 days"
            />
          </div>

          <div className="hidden md:flex items-center gap-1.5 text-[10px] text-muted-foreground/70">
            <Link2 className="h-2.5 w-2.5" />
            <span className="font-mono">15s</span>
          </div>

          {/* Keyboard shortcuts trigger */}
          <Tooltip delayDuration={300}>
            <TooltipTrigger asChild>
              <button
                onClick={() => setShortcutsOpen(true)}
                className="flex items-center justify-center h-5 min-w-[18px] rounded border border-border/50 bg-muted/60 px-1.5 font-mono text-[10px] font-semibold text-muted-foreground hover:text-foreground hover:bg-muted hover:border-primary/30 transition-all duration-200 hover:shadow-[0_0_8px_oklch(0.65_0.19_160/15%)]"
                aria-label="Open keyboard shortcuts"
              >
                ?
              </button>
            </TooltipTrigger>
            <TooltipContent side="top" className="text-xs">
              <p className="font-medium">Keyboard Shortcuts</p>
              <p className="text-muted-foreground">Press ? to toggle</p>
            </TooltipContent>
          </Tooltip>

          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <Clock className="h-3 w-3" />
            <span>{timeSinceRefresh}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
