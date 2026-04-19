'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { motion } from 'framer-motion'
import {
  Activity,
  Zap,
  Wifi,
  RefreshCw,
  ArrowUpDown,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

// ─── Utility: generate realistic random in range ────────────────────
function randInRange(min: number, max: number) {
  return Math.random() * (max - min) + min
}

// ─── Utility: clamp ────────────────────────────────────────────────
function clamp(val: number, min: number, max: number) {
  return Math.max(min, Math.min(max, val))
}

// ─── Sub-widget: Live Request Counter ──────────────────────────────
function LiveRequestCounter() {
  const [displayed, setDisplayed] = useState(12847)
  const targetRef = useRef(12847)
  const rafRef = useRef<number>(0)

  // Every 2 seconds, pick a new random target request count
  useEffect(() => {
    const interval = setInterval(() => {
      const prev = targetRef.current
      const delta = Math.round(randInRange(-800, 1200))
      targetRef.current = clamp(prev + delta, 8000, 22000)
    }, 2000)
    return () => clearInterval(interval)
  }, [])

  // requestAnimationFrame for smooth interpolation
  useEffect(() => {
    let current = 12847
    const ease = 0.06

    function tick() {
      const target = targetRef.current
      current += (target - current) * ease
      setDisplayed(Math.round(current))
      rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [])

  return (
    <div className="flex flex-col items-center justify-center gap-1">
      <div className="flex items-baseline gap-1.5">
        <span className="text-3xl sm:text-4xl font-bold font-mono tabular-nums tracking-tight text-foreground">
          {displayed.toLocaleString()}
        </span>
        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
          req/s
        </span>
      </div>
      <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
        <ArrowUpDown className="h-3 w-3 text-emerald-500" />
        <span>Live throughput</span>
      </div>
    </div>
  )
}

// ─── Sub-widget: Error Rate Gauge (SVG arc) ────────────────────────
function ErrorRateGauge() {
  const [errorRate, setErrorRate] = useState(0.42)
  const prevRateRef = useRef(0.42)

  useEffect(() => {
    const interval = setInterval(() => {
      const prev = prevRateRef.current
      const delta = randInRange(-0.5, 0.8)
      const next = clamp(prev + delta, 0.05, 4.5)
      prevRateRef.current = next
      setErrorRate(next)
    }, 2500)
    return () => clearInterval(interval)
  }, [])

  // Arc gauge parameters
  const cx = 50
  const cy = 54
  const r = 38
  const strokeWidth = 7
  const startAngle = 135  // degrees
  const endAngle = 405    // degrees (270° sweep)
  const totalSweep = endAngle - startAngle // 270

  // Determine color
  const color = errorRate < 1 ? '#10b981' : errorRate <= 3 ? '#f59e0b' : '#ef4444'
  const colorBg = errorRate < 1 ? 'oklch(0.65 0.19 160 / 0.12)' : errorRate <= 3 ? 'oklch(0.75 0.18 75 / 0.12)' : 'oklch(0.65 0.22 25 / 0.12)'

  // Convert percentage (capped at 5%) to sweep
  const pct = clamp(errorRate / 5, 0, 1)
  const sweepAngle = totalSweep * pct
  const circumference = 2 * Math.PI * r
  const dashLen = (sweepAngle / 360) * circumference

  // Path for background arc
  const polarToCart = (angle: number) => ({
    x: cx + r * Math.cos((angle * Math.PI) / 180),
    y: cy + r * Math.sin((angle * Math.PI) / 180),
  })
  const start = polarToCart(startAngle)
  const end = polarToCart(endAngle)
  const arcPath = `M ${start.x} ${start.y} A ${r} ${r} 0 1 1 ${end.x} ${end.y}`

  return (
    <div className="flex flex-col items-center gap-1">
      <svg width="100" height="80" viewBox="0 0 100 80" className="overflow-visible">
        {/* Background arc */}
        <path
          d={arcPath}
          fill="none"
          stroke={colorBg}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
        {/* Filled arc */}
        <path
          d={arcPath}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={`${dashLen} ${circumference}`}
          style={{ transition: 'stroke-dasharray 0.8s ease, stroke 0.5s ease' }}
        />
        {/* Center text */}
        <text
          x={cx}
          y={cy - 2}
          textAnchor="middle"
          dominantBaseline="central"
          className="font-mono font-bold"
          fill="currentColor"
          fontSize="16"
          style={{ color }}
        >
          {errorRate.toFixed(2)}%
        </text>
        <text
          x={cx}
          y={cy + 14}
          textAnchor="middle"
          dominantBaseline="central"
          className="fill-muted-foreground"
          fontSize="8"
        >
          error rate
        </text>
      </svg>
      <div className="flex items-center gap-1.5 text-[9px] text-muted-foreground">
        <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
        <span>&lt;1%</span>
        <div className="h-1.5 w-1.5 rounded-full bg-amber-500 ml-1" />
        <span>1-3%</span>
        <div className="h-1.5 w-1.5 rounded-full bg-red-500 ml-1" />
        <span>&gt;3%</span>
      </div>
    </div>
  )
}

// ─── Sub-widget: Live Throughput Graph (pure SVG) ──────────────────
function LiveThroughputGraph() {
  const [data, setData] = useState<number[]>(() =>
    Array.from({ length: 30 }, () => Math.round(randInRange(8000, 18000)))
  )
  const dataRef = useRef(data)

  useEffect(() => {
    const interval = setInterval(() => {
      const prev = dataRef.current
      const lastVal = prev[prev.length - 1]
      const next = clamp(
        Math.round(lastVal + randInRange(-2500, 3000)),
        5000,
        22000
      )
      const nextData = [...prev.slice(1), next]
      dataRef.current = nextData
      setData(nextData)
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  const width = 280
  const height = 56
  const padding = 2

  const max = Math.max(...data)
  const min = Math.min(...data)
  const range = max - min || 1

  const points = data.map((v, i) => {
    const x = padding + (i / (data.length - 1)) * (width - padding * 2)
    const y = padding + (1 - (v - min) / range) * (height - padding * 2)
    return `${x},${y}`
  }).join(' ')

  const areaPoints = `${padding},${height} ${points} ${width - padding},${height}`

  // Compute latest value for display
  const latest = data[data.length - 1]

  return (
    <div className="flex flex-col gap-1.5 w-full">
      <div className="flex items-center justify-between">
        <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">
          Throughput · 30s window
        </span>
        <span className="text-xs font-mono font-semibold text-foreground tabular-nums">
          {latest.toLocaleString()} req/s
        </span>
      </div>
      <svg
        width="100%"
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        className="w-full"
      >
        <defs>
          <linearGradient id="rt-throughput-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10b981" stopOpacity={0.25} />
            <stop offset="100%" stopColor="#10b981" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <polygon
          points={areaPoints}
          fill="url(#rt-throughput-grad)"
          style={{ transition: 'all 0.3s ease' }}
        />
        <polyline
          points={points}
          fill="none"
          stroke="#10b981"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ transition: 'all 0.3s ease' }}
        />
        {/* Latest point dot */}
        {data.length > 0 && (
          <circle
            cx={
              padding +
              ((data.length - 1) / (data.length - 1)) * (width - padding * 2)
            }
            cy={
              padding +
              (1 - (latest - min) / range) * (height - padding * 2)
            }
            r={3}
            fill="#10b981"
            className="animate-pulse"
          />
        )}
      </svg>
    </div>
  )
}

// ─── Sub-widget: Connection Status ─────────────────────────────────
function ConnectionStatus() {
  const [connectedSince] = useState(() => new Date())
  const [elapsed, setElapsed] = useState('00:00:00')
  const [latency, setLatency] = useState(12)

  // Timer for elapsed time
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date()
      const diff = Math.floor((now.getTime() - connectedSince.getTime()) / 1000)
      const h = Math.floor(diff / 3600)
      const m = Math.floor((diff % 3600) / 60)
      const s = diff % 60
      setElapsed(
        `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
      )
    }, 1000)
    return () => clearInterval(interval)
  }, [connectedSince])

  // Simulate latency jitter
  useEffect(() => {
    const interval = setInterval(() => {
      setLatency(Math.round(randInRange(8, 28)))
    }, 3000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-2">
        {/* Pulsing green dot */}
        <span className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
        </span>
        <Badge
          variant="outline"
          className="badge-glow-success text-[10px] px-2 py-0 border-emerald-500/30 text-emerald-500 font-semibold uppercase tracking-wider"
        >
          Live
        </Badge>
      </div>
      <div className="hidden sm:flex items-center gap-3 text-[10px] text-muted-foreground font-mono">
        <span>
          Since{' '}
          {connectedSince.toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          })}
        </span>
        <span className="h-3 w-px bg-border" />
        <span>Uptime {elapsed}</span>
        <span className="h-3 w-px bg-border" />
        <span>
          <span className={latency < 20 ? 'text-emerald-500' : 'text-amber-500'}>
            {latency}ms
          </span>{' '}
          latency
        </span>
      </div>
    </div>
  )
}

// ─── Sub-widget: Auto-refresh Progress Bar ─────────────────────────
function AutoRefreshIndicator() {
  const [progress, setProgress] = useState(0)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const resetCycle = useCallback(() => {
    setProgress(0)
  }, [])

  useEffect(() => {
    // Increment progress smoothly
    const step = 100 / 30 // 30 seconds to fill
    intervalRef.current = setInterval(() => {
      setProgress((prev) => {
        const next = prev + step / 10 // update 10 times per second
        if (next >= 100) {
          resetCycle()
          return 0
        }
        return next
      })
    }, 100)

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [resetCycle])

  const secondsLeft = Math.max(0, Math.ceil(30 * (1 - progress / 100)))

  return (
    <div className="flex items-center gap-2.5 min-w-0">
      <RefreshCw
        className={`h-3.5 w-3.5 text-muted-foreground flex-shrink-0 ${progress < 1 ? 'animate-none' : ''}`}
        style={{ animation: 'spin 3s linear infinite' }}
      />
      <div className="flex-1 min-w-0">
        <div className="h-1.5 w-full rounded-full bg-muted/50 overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-emerald-500/80"
            initial={{ width: '0%' }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.1, ease: 'linear' }}
          />
        </div>
      </div>
      <span className="text-[10px] font-mono text-muted-foreground tabular-nums flex-shrink-0">
        {secondsLeft}s
      </span>
    </div>
  )
}

// ─── Main Component ────────────────────────────────────────────────
export function RealtimeMetrics() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className="glass-card neon-glow-green rounded-xl"
    >
      <Card className="bg-transparent border-0 shadow-none">
        <CardHeader className="pb-2 px-4 pt-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                <Activity className="h-4 w-4 text-emerald-500" />
              </div>
              <div>
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  Real-time Metrics
                  <Zap className="h-3.5 w-3.5 text-emerald-500" />
                </CardTitle>
                <p className="text-[10px] text-muted-foreground">
                  Streaming telemetry · Client-simulated
                </p>
              </div>
            </div>
            <ConnectionStatus />
          </div>
        </CardHeader>

        <CardContent className="px-4 pb-3 space-y-4">
          {/* Top row: Request Counter + Error Rate */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Card className="bg-muted/20 border-border/40 py-3 px-4">
              <CardContent className="p-0">
                <LiveRequestCounter />
              </CardContent>
            </Card>
            <Card className="bg-muted/20 border-border/40 py-3 px-4">
              <CardContent className="p-0">
                <ErrorRateGauge />
              </CardContent>
            </Card>
          </div>

          {/* Throughput graph */}
          <Card className="bg-muted/20 border-border/40 py-3 px-4">
            <CardContent className="p-0">
              <LiveThroughputGraph />
            </CardContent>
          </Card>

          {/* Footer: Auto-refresh indicator */}
          <div className="flex items-center gap-3 pt-1">
            <Wifi className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
            <AutoRefreshIndicator />
            <span className="text-[10px] text-muted-foreground hidden md:inline flex-shrink-0">
              Auto-refresh
            </span>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}
