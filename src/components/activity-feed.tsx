'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Activity,
  Rocket,
  AlertTriangle,
  Server,
  Plus,
  Trash2,
  Heart,
  Zap,
  Clock,
  Radio,
  X,
  ShieldCheck,
  ShieldX,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'

// ── Types ───────────────────────────────────────────────────────────────────

type EventType = 'deployment' | 'alert' | 'scaling' | 'resource' | 'health'

interface FeedEvent {
  id: string
  type: EventType
  service: string
  message: string
  timestamp: number
  icon: React.ElementType
  color: string
  bgColor: string
}

// ── Event Templates ─────────────────────────────────────────────────────────

const eventTemplates: Omit<FeedEvent, 'id' | 'timestamp'>[] = [
  // Deployments (green)
  { type: 'deployment', service: 'api-gateway', message: 'Deployed v2.14.4 successfully', icon: Rocket, color: 'text-emerald-500', bgColor: 'bg-emerald-500/10' },
  { type: 'deployment', service: 'auth-service', message: 'Deployed v3.5.1 to staging', icon: Rocket, color: 'text-emerald-500', bgColor: 'bg-emerald-500/10' },
  { type: 'deployment', service: 'payment-service', message: 'Rollback to v1.9.2 completed', icon: Rocket, color: 'text-emerald-500', bgColor: 'bg-emerald-500/10' },
  { type: 'deployment', service: 'user-service', message: 'Deployed v4.2.0 to production', icon: Rocket, color: 'text-emerald-500', bgColor: 'bg-emerald-500/10' },
  { type: 'deployment', service: 'notification-svc', message: 'Deployed v1.8.3 to staging', icon: Rocket, color: 'text-emerald-500', bgColor: 'bg-emerald-500/10' },
  { type: 'deployment', service: 'search-service', message: 'Deployed v2.0.1 to production', icon: Rocket, color: 'text-emerald-500', bgColor: 'bg-emerald-500/10' },
  { type: 'deployment', service: 'analytics-engine', message: 'Canary deployment v5.0.0 started', icon: Rocket, color: 'text-emerald-500', bgColor: 'bg-emerald-500/10' },

  // Alerts (red)
  { type: 'alert', service: 'payment-service', message: 'High latency detected (>200ms)', icon: AlertTriangle, color: 'text-red-500', bgColor: 'bg-red-500/10' },
  { type: 'alert', service: 'api-gateway', message: 'Error rate exceeded 5% threshold', icon: AlertTriangle, color: 'text-red-500', bgColor: 'bg-red-500/10' },
  { type: 'alert', service: 'user-service', message: 'Memory usage at 92% on 2 instances', icon: AlertTriangle, color: 'text-red-500', bgColor: 'bg-red-500/10' },
  { type: 'alert', service: 'database-primary', message: 'Connection pool exhausted', icon: AlertTriangle, color: 'text-red-500', bgColor: 'bg-red-500/10' },
  { type: 'alert', service: 'storage-service', message: 'S3 bucket throttling detected', icon: AlertTriangle, color: 'text-red-500', bgColor: 'bg-red-500/10' },
  { type: 'alert', service: 'auth-service', message: 'JWT token validation failures spike', icon: AlertTriangle, color: 'text-red-500', bgColor: 'bg-red-500/10' },

  // Scaling (blue)
  { type: 'scaling', service: 'auth-service', message: 'Auto-scaled from 2 to 4 instances', icon: ArrowUpRight, color: 'text-sky-500', bgColor: 'bg-sky-500/10' },
  { type: 'scaling', service: 'api-gateway', message: 'Scaled up to 6 instances (CPU > 80%)', icon: ArrowUpRight, color: 'text-sky-500', bgColor: 'bg-sky-500/10' },
  { type: 'scaling', service: 'search-service', message: 'Scaled down from 5 to 3 instances', icon: ArrowDownRight, color: 'text-sky-500', bgColor: 'bg-sky-500/10' },
  { type: 'scaling', service: 'payment-service', message: 'Auto-scaled from 3 to 6 instances', icon: ArrowUpRight, color: 'text-sky-500', bgColor: 'bg-sky-500/10' },
  { type: 'scaling', service: 'notification-svc', message: 'Horizontal pod autoscaler triggered', icon: ArrowUpRight, color: 'text-sky-500', bgColor: 'bg-sky-500/10' },

  // Resource (gray)
  { type: 'resource', service: 'storage-service', message: 'New S3 bucket provisioned', icon: Plus, color: 'text-muted-foreground', bgColor: 'bg-muted/50' },
  { type: 'resource', service: 'infra-terraform', message: 'RDS instance db-read-replica created', icon: Server, color: 'text-muted-foreground', bgColor: 'bg-muted/50' },
  { type: 'resource', service: 'infra-terraform', message: 'Lambda function cleanup completed', icon: Trash2, color: 'text-muted-foreground', bgColor: 'bg-muted/50' },
  { type: 'resource', service: 'cdn-service', message: 'CloudFront distribution updated', icon: Zap, color: 'text-muted-foreground', bgColor: 'bg-muted/50' },
  { type: 'resource', service: 'infra-terraform', message: 'Security group rules modified', icon: ShieldCheck, color: 'text-muted-foreground', bgColor: 'bg-muted/50' },
  { type: 'resource', service: 'cache-service', message: 'ElastiCache node added to cluster', icon: Plus, color: 'text-muted-foreground', bgColor: 'bg-muted/50' },

  // Health (green/red)
  { type: 'health', service: 'user-service', message: 'Health check passed', icon: ShieldCheck, color: 'text-emerald-500', bgColor: 'bg-emerald-500/10' },
  { type: 'health', service: 'api-gateway', message: 'Health check passed', icon: ShieldCheck, color: 'text-emerald-500', bgColor: 'bg-emerald-500/10' },
  { type: 'health', service: 'payment-service', message: 'Health check passed', icon: ShieldCheck, color: 'text-emerald-500', bgColor: 'bg-emerald-500/10' },
  { type: 'health', service: 'auth-service', message: 'Health check passed', icon: ShieldCheck, color: 'text-emerald-500', bgColor: 'bg-emerald-500/10' },
  { type: 'health', service: 'analytics-engine', message: 'Health check failed — restarting', icon: ShieldX, color: 'text-red-500', bgColor: 'bg-red-500/10' },
  { type: 'health', service: 'search-service', message: 'Health check passed', icon: ShieldCheck, color: 'text-emerald-500', bgColor: 'bg-emerald-500/10' },
]

// ── Helpers ─────────────────────────────────────────────────────────────────

const MAX_ITEMS = 20

let eventIdCounter = 0
function generateId(): string {
  return `evt-${Date.now()}-${++eventIdCounter}`
}

function randomInterval(): number {
  return Math.floor(Math.random() * 6000) + 5000 // 5-11 seconds
}

function formatRelativeTime(ts: number): string {
  const diff = Date.now() - ts
  const seconds = Math.floor(diff / 1000)
  if (seconds < 5) return 'just now'
  if (seconds < 60) return `${seconds}s ago`
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  return `${Math.floor(minutes / 60)}h ago`
}

function getTypeBadgeColor(type: EventType): string {
  switch (type) {
    case 'deployment': return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
    case 'alert': return 'bg-red-500/10 text-red-500 border-red-500/20'
    case 'scaling': return 'bg-sky-500/10 text-sky-500 border-sky-500/20'
    case 'resource': return 'bg-muted/60 text-muted-foreground border-border/40'
    case 'health': return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
  }
}

function getTypeLabel(type: EventType): string {
  switch (type) {
    case 'deployment': return 'deploy'
    case 'alert': return 'alert'
    case 'scaling': return 'scaling'
    case 'resource': return 'resource'
    case 'health': return 'health'
  }
}

// ── Feed Item ───────────────────────────────────────────────────────────────

function FeedItem({ event, isLatest }: { event: FeedEvent; isLatest: boolean }) {
  const [timeStr, setTimeStr] = useState(() => formatRelativeTime(event.timestamp))

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeStr(formatRelativeTime(event.timestamp))
    }, 10000)
    return () => clearInterval(interval)
  }, [event.timestamp])

  const Icon = event.icon

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: 20, scale: 0.95 }}
      transition={{
        duration: 0.35,
        ease: [0.25, 0.46, 0.45, 0.94],
      }}
      className="flex items-start gap-2.5 px-3 py-2.5 rounded-lg hover:bg-muted/40 transition-colors group"
    >
      {/* Icon circle */}
      <div className={`shrink-0 mt-0.5 flex h-7 w-7 items-center justify-center rounded-full ${event.bgColor} ring-1 ring-border/30`}>
        <Icon className={`h-3.5 w-3.5 ${event.color}`} />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 mb-0.5">
          <span className="text-[10px] font-mono font-medium text-foreground/70 truncate">
            {event.service}
          </span>
          <Badge
            variant="outline"
            className={`text-[8px] font-medium px-1 py-0 leading-none shrink-0 ${getTypeBadgeColor(event.type)}`}
          >
            {getTypeLabel(event.type)}
          </Badge>
        </div>
        <p className="text-[11px] text-muted-foreground leading-snug line-clamp-2">
          {event.message}
        </p>
      </div>

      {/* Timestamp */}
      <span className="shrink-0 text-[9px] text-muted-foreground/60 font-mono mt-0.5 flex items-center gap-0.5">
        <Clock className="h-2.5 w-2.5" />
        {timeStr}
      </span>
    </motion.div>
  )
}

// ── Floating Toggle Button ──────────────────────────────────────────────────

function ToggleButton({
  isOpen,
  onClick,
  eventCount,
}: {
  isOpen: boolean
  onClick: () => void
  eventCount: number
}) {
  return (
    <motion.div
      className="fixed bottom-5 left-5 z-[60]"
      initial={{ opacity: 0, scale: 0.8, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 1.2 }}
    >
      <Button
        onClick={onClick}
        size="sm"
        className={`
          h-10 px-3.5 rounded-xl gap-2 shadow-lg
          transition-all duration-300 cursor-pointer
          ${isOpen
            ? 'bg-primary text-primary-foreground shadow-primary/25'
            : 'glass-card hover:bg-accent/60 text-foreground border-border/50'
          }
        `}
        aria-label={isOpen ? 'Hide activity feed' : 'Show activity feed'}
      >
        <Radio className={`h-3.5 w-3.5 ${isOpen ? 'text-primary-foreground' : 'text-emerald-500'} ${!isOpen ? 'animate-pulse' : ''}`} />
        <span className="text-xs font-medium">Live</span>
        {!isOpen && eventCount > 0 && (
          <span className="flex items-center justify-center h-4 min-w-4 rounded-full bg-primary text-primary-foreground text-[9px] font-bold px-1">
            {eventCount > 9 ? '9+' : eventCount}
          </span>
        )}
      </Button>
    </motion.div>
  )
}

// ── Slide-in Panel ──────────────────────────────────────────────────────────

function FeedPanel({
  events,
  onClear,
  onClose,
}: {
  events: FeedEvent[]
  onClear: () => void
  onClose: () => void
}) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const prevCountRef = useRef(0)

  // Auto-scroll to top when new items arrive
  useEffect(() => {
    if (events.length > prevCountRef.current && scrollRef.current) {
      scrollRef.current.scrollTop = 0
    }
    prevCountRef.current = events.length
  }, [events.length])

  return (
    <>
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 z-[70] bg-black/20 dark:bg-black/40 backdrop-blur-[2px]"
        onClick={onClose}
      />

      {/* Panel */}
      <motion.div
        initial={{ x: '100%', opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: '100%', opacity: 0 }}
        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
        className="fixed right-0 top-0 bottom-0 z-[80] w-[340px] sm:w-[380px] flex flex-col shadow-2xl"
      >
        <div className="glass-card flex flex-col h-full rounded-none sm:rounded-l-2xl border-r-0 border-t-0 border-b-0 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-border/40 shrink-0">
            <div className="flex items-center gap-2.5">
              <Activity className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-semibold text-foreground">Activity Feed</h3>
              {/* Live indicator */}
              <div className="flex items-center gap-1.5 ml-1">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                <span className="text-[10px] font-medium text-emerald-500">Live</span>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-[10px] text-muted-foreground mr-1">
                {events.length} events
              </span>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive"
                onClick={onClear}
                aria-label="Clear all events"
                disabled={events.length === 0}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
                onClick={onClose}
                aria-label="Close feed"
              >
                <X className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>

          {/* Feed content */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto custom-scrollbar max-h-[calc(100vh-52px)]">
            <div className="p-2">
              <AnimatePresence initial={false} mode="popLayout">
                {events.length === 0 ? (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col items-center justify-center py-16 text-muted-foreground"
                  >
                    <Activity className="h-8 w-8 mb-3 opacity-30" />
                    <p className="text-xs">No activity yet</p>
                    <p className="text-[10px] mt-1 opacity-60">Events will appear here in real-time</p>
                  </motion.div>
                ) : (
                  events.map((event) => (
                    <FeedItem key={event.id} event={event} isLatest={event === events[0]} />
                  ))
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </motion.div>
    </>
  )
}

// ── Generate Initial Events ─────────────────────────────────────────────────

function createInitialEvents(count: number): FeedEvent[] {
  const events: FeedEvent[] = []
  for (let i = 0; i < count; i++) {
    const template = eventTemplates[Math.floor(Math.random() * eventTemplates.length)]
    events.push({
      ...template,
      id: generateId(),
      timestamp: Date.now() - (count - i) * 15000 - Math.random() * 10000,
    })
  }
  return events
}

// ── Main Component ──────────────────────────────────────────────────────────

export function LiveActivityFeed() {
  const [isOpen, setIsOpen] = useState(false)
  const [events, setEvents] = useState<FeedEvent[]>(() => createInitialEvents(6))
  const [totalGenerated, setTotalGenerated] = useState(6)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Start generating events
  useEffect(() => {
    // Define the recursive generator
    const generateEvent = () => {
      const template = eventTemplates[Math.floor(Math.random() * eventTemplates.length)]
      const newEvent: FeedEvent = {
        ...template,
        id: generateId(),
        timestamp: Date.now(),
      }

      setEvents((prev) => [newEvent, ...prev].slice(0, MAX_ITEMS))
      setTotalGenerated((c) => c + 1)

      timerRef.current = setTimeout(generateEvent, randomInterval())
    }

    // Start the interval after a short delay
    timerRef.current = setTimeout(generateEvent, randomInterval())

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  const handleClear = useCallback(() => {
    setEvents([])
  }, [])

  const handleClose = useCallback(() => {
    setIsOpen(false)
  }, [])

  const handleToggle = useCallback(() => {
    setIsOpen((prev) => !prev)
  }, [])

  // Badge count: events generated while panel is closed
  const badgeCount = isOpen ? 0 : Math.min(totalGenerated - 6, 99)

  return (
    <>
      <ToggleButton
        isOpen={isOpen}
        onClick={handleToggle}
        eventCount={badgeCount}
      />

      <AnimatePresence>
        {isOpen && (
          <FeedPanel
            events={events}
            onClear={handleClear}
            onClose={handleClose}
          />
        )}
      </AnimatePresence>
    </>
  )
}
