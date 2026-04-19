'use client'

import { useEffect, useState, useCallback, useMemo } from 'react'
import { motion } from 'framer-motion'
import {
  Rocket,
  CheckCircle2,
  XCircle,
  Loader2,
  RotateCcw,
  Clock,
  GitBranch,
  User,
  MapPin,
  Search,
  Timer,
  TrendingUp,
  BarChart3,
  GitMerge,
  Play,
  ChevronRight,
  CircleDot,
  ShieldCheck,
  Globe,
  Plus,
  Trash2,
} from 'lucide-react'
import { Area, AreaChart, Bar, BarChart, XAxis, YAxis, CartesianGrid, Cell } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { Progress } from '@/components/ui/progress'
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

interface Deployment {
  id: string
  service: string
  version: string
  environment: 'production' | 'staging' | 'development'
  status: 'success' | 'failed' | 'in_progress' | 'rolled_back'
  deployer: string
  startedAt: string
  completedAt: string | null
  duration: number | null
  commitHash: string
  commitMessage: string
  rollbackFrom?: string
}

function makeRelativeISO(minutesAgo: number): string {
  return new Date(Date.now() - minutesAgo * 60000).toISOString()
}

function getFallbackDeployments(): Deployment[] {
  const now = Date.now()
  return [
    { id: '1', service: 'notification-svc', version: 'v1.8.0', environment: 'production', status: 'in_progress', deployer: 'Sarah Chen', startedAt: makeRelativeISO(2), completedAt: null, duration: null, commitHash: 'a3f8c2d', commitMessage: 'feat: add push notification batching' },
    { id: '2', service: 'api-gateway', version: 'v2.14.3', environment: 'production', status: 'success', deployer: 'Alex Kumar', startedAt: makeRelativeISO(15), completedAt: makeRelativeISO(12), duration: 135, commitHash: 'b7d1e4f', commitMessage: 'fix: optimize request routing' },
    { id: '3', service: 'payment-service', version: 'v3.2.1', environment: 'production', status: 'success', deployer: 'Maria Garcia', startedAt: makeRelativeISO(60), completedAt: makeRelativeISO(56), duration: 210, commitHash: 'c9a2b3e', commitMessage: 'feat: add Stripe webhook retry logic' },
    { id: '4', service: 'user-service', version: 'v4.1.2', environment: 'production', status: 'failed', deployer: 'James Wilson', startedAt: makeRelativeISO(180), completedAt: makeRelativeISO(178), duration: 105, commitHash: 'd4e5f6a', commitMessage: 'fix: migration script' },
    { id: '5', service: 'search-service', version: 'v2.0.4', environment: 'staging', status: 'success', deployer: 'Sarah Chen', startedAt: makeRelativeISO(300), completedAt: makeRelativeISO(297), duration: 202, commitHash: 'e7f8a1b', commitMessage: 'perf: improve ES query caching' },
  ]
}

const fallbackDeployments = getFallbackDeployments()

const successRateConfig: ChartConfig = {
  successRate: { label: 'Success Rate %', color: 'oklch(0.65 0.19 160)' },
}

const durationConfig: ChartConfig = {
  duration: { label: 'Duration (s)', color: 'oklch(0.6 0.15 190)' },
}

function StatusIcon({ status }: { status: Deployment['status'] }) {
  switch (status) {
    case 'success':
      return <CheckCircle2 className="h-5 w-5 text-emerald-500" />
    case 'failed':
      return <XCircle className="h-5 w-5 text-red-500" />
    case 'in_progress':
      return <Loader2 className="h-5 w-5 text-sky-500 animate-spin" />
    case 'rolled_back':
      return <RotateCcw className="h-5 w-5 text-amber-500" />
  }
}

function StatusBadge({ status }: { status: Deployment['status'] }) {
  const styles: Record<Deployment['status'], string> = {
    success: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    failed: 'bg-red-500/10 text-red-500 border-red-500/20',
    in_progress: 'bg-sky-500/10 text-sky-500 border-sky-500/20',
    rolled_back: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
  }
  const labels: Record<Deployment['status'], string> = {
    success: 'Success',
    failed: 'Failed',
    in_progress: 'In Progress',
    rolled_back: 'Rolled Back',
  }
  return (
    <Badge variant="outline" className={`text-[10px] font-medium ${styles[status]}`}>
      {labels[status]}
    </Badge>
  )
}

function EnvBadge({ env }: { env: Deployment['environment'] }) {
  const styles: Record<Deployment['environment'], string> = {
    production: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    staging: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
    development: 'bg-sky-500/10 text-sky-500 border-sky-500/20',
  }
  return (
    <Badge variant="outline" className={`text-[9px] font-medium ${styles[env]}`}>
      {env}
    </Badge>
  )
}

function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}m ${secs}s`
}

function formatTime(isoString: string): string {
  const date = new Date(isoString)
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return date.toLocaleDateString()
}

function DeploymentPipeline() {
  const steps = [
    { label: 'Source', icon: GitBranch, status: 'complete' },
    { label: 'Build', icon: Play, status: 'complete' },
    { label: 'Test', icon: ShieldCheck, status: 'complete' },
    { label: 'Staging', icon: Globe, status: 'complete' },
    { label: 'Production', icon: Rocket, status: 'active' },
  ]

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm overflow-hidden">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold">Deployment Pipeline</CardTitle>
          <Badge variant="outline" className="text-sky-500 border-sky-500/30 text-[10px]">
            <Loader2 className="h-3 w-3 mr-1 animate-spin" />
            Active
          </Badge>
        </div>
        <CardDescription className="text-[11px]">notification-svc v1.8.0 → Production</CardDescription>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex items-center gap-0 overflow-x-auto pb-2">
          {steps.map((step, index) => (
            <div key={step.label} className="flex items-center">
              <div className="flex flex-col items-center gap-1.5 min-w-[70px]">
                <div className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-all ${
                  step.status === 'complete'
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500'
                    : step.status === 'active'
                    ? 'bg-sky-500/10 border-sky-500/30 text-sky-500'
                    : 'bg-muted/30 border-border/30 text-muted-foreground'
                }`}>
                  {step.status === 'complete' ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : step.status === 'active' ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <CircleDot className="h-4 w-4" />
                  )}
                </div>
                <span className={`text-[10px] font-medium ${
                  step.status === 'complete' ? 'text-emerald-500' :
                  step.status === 'active' ? 'text-sky-500' :
                  'text-muted-foreground'
                }`}>
                  {step.label}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div className="flex items-center mx-1 mb-5">
                  <div className={`h-[2px] w-6 ${
                    step.status === 'complete' ? 'bg-emerald-500/50' : 'bg-border/50'
                  }`} />
                  <ChevronRight className={`h-3 w-3 -mx-0.5 ${
                    step.status === 'complete' ? 'text-emerald-500/50' : 'text-border/50'
                  }`} />
                </div>
              )}
            </div>
          ))}
        </div>
        <div className="mt-3 p-3 rounded-lg bg-muted/20 border border-border/30">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] text-muted-foreground">Deploying to Production</span>
            <span className="text-[10px] font-mono text-sky-500">67%</span>
          </div>
          <Progress value={67} className="h-1.5 [&>[data-slot=progress-indicator]]:bg-sky-500" />
          <p className="text-[10px] text-muted-foreground mt-2">Rolling update: 2 of 3 instances updated</p>
        </div>
      </CardContent>
    </Card>
  )
}

interface DeploymentCardProps {
  deployment: Deployment
  index: number
  onDelete: (deployment: Deployment) => void
}

function DeploymentCard({ deployment, index, onDelete }: DeploymentCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay: index * 0.04 }}
    >
      <Card className={`group border-border/50 bg-card/50 backdrop-blur-sm hover:border-border/80 transition-all card-hover-transition ${deployment.status === 'failed' ? 'border-red-500/20' : ''}`}>
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 shrink-0">
              <StatusIcon status={deployment.status} />
            </div>

            <div className="flex-1 min-w-0 space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-sm font-semibold font-mono">{deployment.service}</h3>
                  <Badge variant="outline" className="text-[9px] font-mono px-1.5 py-0">
                    {deployment.version}
                  </Badge>
                  <EnvBadge env={deployment.environment} />
                  <StatusBadge status={deployment.status} />
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    {formatTime(deployment.startedAt)}
                  </div>
                  <div className="card-actions-hidden">
                    <button
                      onClick={() => onDelete(deployment)}
                      className="p-1.5 rounded-md bg-muted/60 hover:bg-red-500/15 text-muted-foreground hover:text-red-500 transition-all"
                      aria-label="Delete deployment"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <GitBranch className="h-3 w-3 text-muted-foreground mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-foreground truncate">{deployment.commitMessage}</p>
                  <code className="text-[10px] text-muted-foreground font-mono">{deployment.commitHash}</code>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-[10px] text-muted-foreground">
                <div className="flex items-center gap-1">
                  <User className="h-3 w-3" />
                  <span>{deployment.deployer}</span>
                </div>
                {deployment.duration !== null && (
                  <div className="flex items-center gap-1">
                    <Timer className="h-3 w-3" />
                    <span>{formatDuration(deployment.duration)}</span>
                  </div>
                )}
                {deployment.rollbackFrom && (
                  <div className="flex items-center gap-1 text-amber-500">
                    <RotateCcw className="h-3 w-3" />
                    <span>from {deployment.rollbackFrom}</span>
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

interface DeploymentFormData {
  service: string
  version: string
  environment: string
  commit: string
  description: string
  deployedBy: string
}

const defaultDeployForm: DeploymentFormData = {
  service: '',
  version: '1.0.0',
  environment: 'production',
  commit: '',
  description: '',
  deployedBy: 'CI/CD Pipeline',
}

// ─── Recent Activity Timeline ──────────────────────────
function RecentActivityTimeline({ deployments }: { deployments: Deployment[] }) {
  const recent = useMemo(() => deployments.slice(0, 5), [deployments])

  return (
    <div className="relative">
      {/* Vertical connecting line */}
      <div className="absolute left-[11px] top-2 bottom-2 w-px bg-border/40" />

      <div className="space-y-0">
        {recent.map((dep, index) => {
          const isSuccess = dep.status === 'success'
          const isFailed = dep.status === 'failed'
          const dotColor = isSuccess ? 'bg-emerald-500' : isFailed ? 'bg-red-500' : 'bg-sky-500'
          const ringColor = isSuccess ? 'ring-emerald-500/20' : isFailed ? 'ring-red-500/20' : 'ring-sky-500/20'

          return (
            <motion.div
              key={dep.id}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: index * 0.08 }}
              className="relative pl-8 pb-5 last:pb-0"
            >
              {/* Animated dot */}
              <motion.div
                className={`absolute left-[7px] top-1.5 h-[9px] w-[9px] rounded-full border-2 border-background ${dotColor} ring-2 ${ringColor}`}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 400, damping: 15, delay: index * 0.08 + 0.1 }}
              />

              {/* Entry content */}
              <div className="rounded-lg border border-border/40 bg-muted/20 p-3 hover:bg-muted/40 transition-colors">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    {isSuccess ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                    ) : isFailed ? (
                      <XCircle className="h-4 w-4 text-red-500 shrink-0" />
                    ) : (
                      <Loader2 className="h-4 w-4 text-sky-500 shrink-0 animate-spin" />
                    )}
                    <span className="text-xs font-semibold font-mono truncate">{dep.service}</span>
                    <Badge variant="outline" className="text-[9px] font-mono px-1 py-0 shrink-0">
                      {dep.version}
                    </Badge>
                  </div>
                  <span className="text-[10px] text-muted-foreground shrink-0">{formatTime(dep.startedAt)}</span>
                </div>
                <p className="text-[10px] text-muted-foreground mt-1 truncate">{dep.commitMessage}</p>
              </div>
            </motion.div>
          )
        })}
      </div>

      {recent.length === 0 && (
        <div className="text-center py-6 text-xs text-muted-foreground">No recent deployments</div>
      )}
    </div>
  )
}

export function DeploymentsPage() {
  const [deployments, setDeployments] = useState<Deployment[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState<Deployment['status'] | 'all'>('all')
  const [envFilter, setEnvFilter] = useState<Deployment['environment'] | 'all'>('all')
  const [search, setSearch] = useState('')

  // CRUD state
  const [crudOpen, setCrudOpen] = useState(false)
  const [crudMode, setCrudMode] = useState<'create' | 'delete'>('create')
  const [selectedDeployment, setSelectedDeployment] = useState<Deployment | null>(null)
  const [formData, setFormData] = useState<DeploymentFormData>(defaultDeployForm)
  const [availableServices, setAvailableServices] = useState<string[]>([])
  const { toast } = useToast()

  const fetchDeployments = useCallback(async () => {
    try {
      const res = await fetch('/api/deployments')
      if (res.ok) {
        const json = await res.json()
        setDeployments(json)
      } else {
        setDeployments(fallbackDeployments)
      }
    } catch {
      setDeployments(fallbackDeployments)
    } finally {
      setLoading(false)
    }
  }, [])

  // Fetch available services for dropdown
  useEffect(() => {
    fetch('/api/services')
      .then((res) => res.ok ? res.json() : [])
      .then((data) => setAvailableServices(data.map((s: { name: string }) => s.name)))
      .catch(() => {})
  }, [])

  useEffect(() => {
    fetchDeployments()
    const interval = setInterval(fetchDeployments, 30000)
    return () => clearInterval(interval)
  }, [fetchDeployments])

  const filteredDeployments = useMemo(() => {
    return deployments.filter((d) => {
      const matchesStatus = statusFilter === 'all' || d.status === statusFilter
      const matchesEnv = envFilter === 'all' || d.environment === envFilter
      const matchesSearch = search === '' ||
        d.service.toLowerCase().includes(search.toLowerCase()) ||
        d.version.toLowerCase().includes(search.toLowerCase()) ||
        d.commitMessage.toLowerCase().includes(search.toLowerCase()) ||
        d.deployer.toLowerCase().includes(search.toLowerCase())
      return matchesStatus && matchesEnv && matchesSearch
    })
  }, [deployments, statusFilter, envFilter, search])

  const counts = useMemo(() => ({
    success: deployments.filter((d) => d.status === 'success').length,
    failed: deployments.filter((d) => d.status === 'failed').length,
    in_progress: deployments.filter((d) => d.status === 'in_progress').length,
    rolled_back: deployments.filter((d) => d.status === 'rolled_back').length,
  }), [deployments])

  const completedDeployments = deployments.filter(d => d.status === 'success' || d.status === 'failed' || d.status === 'rolled_back')
  const successRate = completedDeployments.length > 0
    ? Math.round((counts.success / completedDeployments.length) * 100)
    : 0

  const deploymentsWithDuration = deployments.filter(d => d.duration !== null)
  const avgDeployTime = deploymentsWithDuration.length > 0
    ? Math.round(deploymentsWithDuration.reduce((sum, d) => sum + (d.duration || 0), 0) / deploymentsWithDuration.length)
    : 0

  const successRateTrend = useMemo(() => {
    return [
      { period: 'Mon', rate: 92 },
      { period: 'Tue', rate: 88 },
      { period: 'Wed', rate: 95 },
      { period: 'Thu', rate: 90 },
      { period: 'Fri', rate: 100 },
      { period: 'Sat', rate: 100 },
      { period: 'Sun', rate: successRate },
    ]
  }, [successRate])

  const durationData = useMemo(() => {
    const completed = deployments.filter(d => d.duration !== null && d.duration > 0)
    return completed.map(d => ({
      service: d.service.split('-').slice(0, 2).join('-'),
      duration: d.duration,
      status: d.status,
      fill: d.status === 'success' ? 'oklch(0.65 0.19 160)' :
            d.status === 'failed' ? 'oklch(0.65 0.22 25)' :
            'oklch(0.75 0.18 75)',
    })).slice(0, 8)
  }, [deployments])

  const handleAdd = () => {
    setFormData(defaultDeployForm)
    setSelectedDeployment(null)
    setCrudMode('create')
    setCrudOpen(true)
  }

  const handleDelete = (deployment: Deployment) => {
    setSelectedDeployment(deployment)
    setCrudMode('delete')
    setCrudOpen(true)
  }

  const handleSubmit = async () => {
    if (!formData.service.trim()) {
      toast({ title: 'Validation Error', description: 'Service is required', variant: 'destructive' })
      return
    }

    try {
      const res = await fetch('/api/deployments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      if (!res.ok) throw new Error('Failed to create deployment')
      toast({ title: 'Deployment Created', description: `${formData.service} ${formData.version}` })
      setCrudOpen(false)
      fetchDeployments()
    } catch {
      toast({ title: 'Error', description: 'Failed to create deployment', variant: 'destructive' })
    }
  }

  const handleDeleteConfirm = async () => {
    if (!selectedDeployment) return
    try {
      const res = await fetch(`/api/deployments?id=${selectedDeployment.id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to delete')
      toast({ title: 'Deployment Deleted', description: `${selectedDeployment.service} ${selectedDeployment.version}` })
      setCrudOpen(false)
      fetchDeployments()
    } catch {
      toast({ title: 'Error', description: 'Failed to delete deployment', variant: 'destructive' })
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
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-8 w-24 rounded-lg" />
          ))}
        </div>
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-40 rounded-xl" />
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
      className="space-y-6 page-accent-deployments mesh-gradient-teal"
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-animated-gradient">Deployments</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Track deployment pipeline activity across all environments
          </p>
        </div>
        <Button size="sm" onClick={handleAdd} className="gap-1.5">
          <Plus className="h-4 w-4" />
          New Deployment
        </Button>
      </div>

      {/* Summary + Pipeline + Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <DeploymentPipeline />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="space-y-3"
        >
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-muted-foreground">Success Rate (7d)</p>
                <TrendingUp className="h-4 w-4 text-emerald-500" />
              </div>
              <div className="flex items-end gap-2">
                <p className="text-3xl font-bold font-mono text-emerald-500">{successRate}%</p>
                <p className="text-xs text-muted-foreground mb-1">{counts.success} of {completedDeployments.length}</p>
              </div>
              <Progress value={successRate} className="h-1.5 mt-2 [&>[data-slot=progress-indicator]]:bg-emerald-500" />
            </CardContent>
          </Card>

          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-muted-foreground">Avg Deploy Time</p>
                <Timer className="h-4 w-4 text-muted-foreground" />
              </div>
              <p className="text-3xl font-bold font-mono">{formatDuration(avgDeployTime)}</p>
              <p className="text-xs text-muted-foreground mt-1">Across {deploymentsWithDuration.length} deployments</p>
            </CardContent>
          </Card>

          <div className="grid grid-cols-2 gap-2">
            <div className="flex items-center gap-2 rounded-lg bg-emerald-500/5 border border-emerald-500/20 px-3 py-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              <div>
                <p className="text-lg font-bold font-mono text-emerald-500">{counts.success}</p>
                <p className="text-[9px] text-muted-foreground">Success</p>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-lg bg-red-500/5 border border-red-500/20 px-3 py-2">
              <XCircle className="h-4 w-4 text-red-500" />
              <div>
                <p className="text-lg font-bold font-mono text-red-500">{counts.failed}</p>
                <p className="text-[9px] text-muted-foreground">Failed</p>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-lg bg-sky-500/5 border border-sky-500/20 px-3 py-2">
              <Loader2 className="h-4 w-4 text-sky-500" />
              <div>
                <p className="text-lg font-bold font-mono text-sky-500">{counts.in_progress}</p>
                <p className="text-[9px] text-muted-foreground">Active</p>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-lg bg-amber-500/5 border border-amber-500/20 px-3 py-2">
              <RotateCcw className="h-4 w-4 text-amber-500" />
              <div>
                <p className="text-lg font-bold font-mono text-amber-500">{counts.rolled_back}</p>
                <p className="text-[9px] text-muted-foreground">Rollbacks</p>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm h-full">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-sm font-semibold">Success Rate Trend</CardTitle>
                  <CardDescription className="text-xs">Last 7 days</CardDescription>
                </div>
                <BarChart3 className="h-4 w-4 text-muted-foreground" />
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <ChartContainer config={successRateConfig} className="h-[160px] w-full">
                <AreaChart data={successRateTrend}>
                  <defs>
                    <linearGradient id="fillSuccessRate" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="oklch(0.65 0.19 160)" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="oklch(0.65 0.19 160)" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(1 0 0 / 5%)" />
                  <XAxis dataKey="period" tickLine={false} axisLine={false} tick={{ fontSize: 10 }} stroke="oklch(0.5 0 0)" />
                  <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 10 }} stroke="oklch(0.5 0 0)" domain={[70, 100]} tickFormatter={(v: number) => `${v}%`} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Area
                    type="monotone"
                    dataKey="rate"
                    stroke="oklch(0.65 0.19 160)"
                    fill="url(#fillSuccessRate)"
                    strokeWidth={2}
                    animationDuration={1200}
                  />
                </AreaChart>
              </ChartContainer>

              <div className="mt-3 pt-3 border-t border-border/30">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-2">Deploy Duration (seconds)</p>
                <ChartContainer config={durationConfig} className="h-[80px] w-full">
                  <BarChart data={durationData} margin={{ left: -10, right: 5, top: 5, bottom: 5 }}>
                    <XAxis dataKey="service" tickLine={false} axisLine={false} tick={{ fontSize: 9 }} stroke="oklch(0.5 0 0)" />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="duration" radius={[2, 2, 0, 0]} animationDuration={800}>
                      {durationData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} className="hover:opacity-80 transition-opacity cursor-pointer" />
                      ))}
                    </Bar>
                  </BarChart>
                </ChartContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search deployments..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-9 text-xs"
          />
        </div>
        <div className="flex gap-1.5">
          {(['all', 'success', 'failed', 'in_progress', 'rolled_back'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-2.5 py-1.5 rounded-md text-[10px] font-medium transition-all duration-200 ${
                statusFilter === s
                  ? 'bg-primary/15 text-primary border border-primary/30 shadow-sm shadow-primary/10'
                  : 'bg-muted/50 text-muted-foreground hover:bg-muted border border-transparent'
              }`}
            >
              {s === 'all' ? 'All Status' : s === 'in_progress' ? 'In Progress' : s === 'rolled_back' ? 'Rolled Back' : s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
        <Separator orientation="vertical" className="hidden sm:block h-9" />
        <div className="flex gap-1.5">
          {(['all', 'production', 'staging', 'development'] as const).map((e) => (
            <button
              key={e}
              onClick={() => setEnvFilter(e)}
              className={`px-2.5 py-1.5 rounded-md text-[10px] font-medium transition-all duration-200 ${
                envFilter === e
                  ? 'bg-primary/15 text-primary border border-primary/30 shadow-sm shadow-primary/10'
                  : 'bg-muted/50 text-muted-foreground hover:bg-muted border border-transparent'
              }`}
            >
              {e === 'all' ? 'All Env' : e.charAt(0).toUpperCase() + e.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Recent Activity Timeline */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.25 }}
      >
        <div className="glass-card data-table-container border border-border/50 rounded-xl p-5">
          <h2 className="text-sm font-semibold mb-1">Recent Activity</h2>
          <p className="text-[11px] text-muted-foreground mb-4">Latest deployment events</p>
          <RecentActivityTimeline deployments={deployments} />
        </div>
      </motion.div>

      {/* Deployment Timeline */}
      <div className="space-y-3">
        {filteredDeployments.map((deployment, index) => (
          <DeploymentCard
            key={deployment.id}
            deployment={deployment}
            index={index}
            onDelete={handleDelete}
          />
        ))}
      </div>

      {filteredDeployments.length === 0 && (
        <div className="text-center py-12">
          <Rocket className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">No deployments matching your filters</p>
        </div>
      )}

      {/* CRUD Dialog */}
      <CrudDialog
        open={crudOpen}
        onOpenChange={setCrudOpen}
        title="Deployment"
        mode={crudMode === 'delete' ? 'delete' : 'create'}
        onSubmit={handleSubmit}
        onDelete={handleDeleteConfirm}
        submitLabel="Deploy"
      >
        <div className="grid gap-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Service" required>
              <Select value={formData.service} onValueChange={(v) => setFormData((f) => ({ ...f, service: v }))}>
                <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Select service" /></SelectTrigger>
                <SelectContent>
                  {availableServices.map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>
            <FormField label="Version" required>
              <Input
                value={formData.version}
                onChange={(e) => setFormData((f) => ({ ...f, version: e.target.value }))}
                placeholder="1.0.0"
                className="h-8 text-xs"
              />
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Environment">
              <Select value={formData.environment} onValueChange={(v) => setFormData((f) => ({ ...f, environment: v }))}>
                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="production">Production</SelectItem>
                  <SelectItem value="staging">Staging</SelectItem>
                  <SelectItem value="development">Development</SelectItem>
                </SelectContent>
              </Select>
            </FormField>
            <FormField label="Deployed By">
              <Input
                value={formData.deployedBy}
                onChange={(e) => setFormData((f) => ({ ...f, deployedBy: e.target.value }))}
                placeholder="CI/CD Pipeline"
                className="h-8 text-xs"
              />
            </FormField>
          </div>
          <FormField label="Commit Hash">
            <Input
              value={formData.commit}
              onChange={(e) => setFormData((f) => ({ ...f, commit: e.target.value }))}
              placeholder="abc1234"
              className="h-8 text-xs"
            />
          </FormField>
          <FormField label="Description">
            <Textarea
              value={formData.description}
              onChange={(e) => setFormData((f) => ({ ...f, description: e.target.value }))}
              placeholder="What changed in this deployment..."
              className="text-xs min-h-[60px]"
            />
          </FormField>
        </div>
      </CrudDialog>
    </motion.div>
  )
}
