'use client'

import { useEffect, useState, useCallback, useMemo } from 'react'
import { motion } from 'framer-motion'
import {
  Blocks,
  Server,
  Shield,
  AlertTriangle,
  Plus,
  Pencil,
  Trash2,
  Search,
  MapPin,
  Clock,
  GitBranch,
  Layers,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Filter,
  Database,
  Globe,
  HardDrive,
  Lock,
  Network,
  SquareFunction as Lambda,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Progress } from '@/components/ui/progress'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { CrudDialog, FormField } from '@/components/crud-dialog'
import { useToast } from '@/hooks/use-toast'

// ── Types ──────────────────────────────────────────────────────────────────

interface TerraformResource {
  id: string
  resourceType: string
  resourceName: string
  address: string
  status: 'managed' | 'removed' | 'planned'
  provider: string
  region: string
  driftDetected: boolean
  lastApplied: string
  appliedBy: string
  workspace: string
  createdAt: string
}

interface Summary {
  total: number
  managed: number
  removed: number
  planned: number
  drifted: number
}

// ── Resource type icon map ─────────────────────────────────────────────────

const RESOURCE_TYPE_CONFIG: Record<string, { icon: LucideIcon; label: string; color: string }> = {
  aws_instance: { icon: Server, label: 'EC2 Instance', color: 'text-sky-500 bg-sky-500/10' },
  aws_db_instance: { icon: Database, label: 'RDS Instance', color: 'text-amber-500 bg-amber-500/10' },
  aws_s3_bucket: { icon: HardDrive, label: 'S3 Bucket', color: 'text-emerald-500 bg-emerald-500/10' },
  aws_lambda_function: { icon: Lambda, label: 'Lambda Function', color: 'text-violet-500 bg-violet-500/10' },
  aws_cloudfront_distribution: { icon: Globe, label: 'CloudFront', color: 'text-orange-500 bg-orange-500/10' },
  aws_eks_cluster: { icon: Layers, label: 'EKS Cluster', color: 'text-cyan-500 bg-cyan-500/10' },
  aws_lb: { icon: Network, label: 'Load Balancer', color: 'text-teal-500 bg-teal-500/10' },
  aws_iam_role: { icon: Shield, label: 'IAM Role', color: 'text-rose-500 bg-rose-500/10' },
  aws_security_group: { icon: Lock, label: 'Security Group', color: 'text-red-500 bg-red-500/10' },
  aws_vpc: { icon: Network, label: 'VPC', color: 'text-indigo-500 bg-indigo-500/10' },
  aws_rds_cluster: { icon: Database, label: 'RDS Cluster', color: 'text-amber-400 bg-amber-400/10' },
  aws_ecs_service: { icon: Blocks, label: 'ECS Service', color: 'text-fuchsia-500 bg-fuchsia-500/10' },
  aws_route53_record: { icon: Globe, label: 'Route53', color: 'text-lime-500 bg-lime-500/10' },
  aws_kms_key: { icon: Lock, label: 'KMS Key', color: 'text-yellow-500 bg-yellow-500/10' },
  aws_sns_topic: { icon: Users, label: 'SNS Topic', color: 'text-pink-500 bg-pink-500/10' },
}

const DEFAULT_CONFIG = { icon: Blocks, label: 'Resource', color: 'text-muted-foreground bg-muted/50' }

function getResourceConfig(type: string) {
  return RESOURCE_TYPE_CONFIG[type] || DEFAULT_CONFIG
}

const RESOURCE_TYPES = [
  'aws_instance',
  'aws_db_instance',
  'aws_s3_bucket',
  'aws_lambda_function',
  'aws_cloudfront_distribution',
  'aws_eks_cluster',
  'aws_lb',
  'aws_iam_role',
  'aws_security_group',
  'aws_vpc',
  'aws_rds_cluster',
  'aws_ecs_service',
  'aws_route53_record',
  'aws_kms_key',
  'aws_sns_topic',
]

const AWS_REGIONS = [
  'us-east-1',
  'us-east-2',
  'us-west-1',
  'us-west-2',
  'eu-west-1',
  'eu-west-2',
  'eu-central-1',
  'ap-southeast-1',
  'ap-southeast-2',
  'ap-northeast-1',
  'sa-east-1',
]

const WORKSPACES = ['production', 'staging', 'development']

// ── Animated Counter ───────────────────────────────────────────────────────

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
    <span className="font-mono">
      {displayed}
      {suffix}
    </span>
  )
}

// ── KPI Card ───────────────────────────────────────────────────────────────

function KpiCard({
  title,
  value,
  icon: Icon,
  iconColor,
  accentFrom,
  accentTo,
  delay = 0,
}: {
  title: string
  value: number
  icon: LucideIcon
  iconColor: string
  accentFrom: string
  accentTo: string
  delay?: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay }}
    >
      <Card className="border-border/50 bg-card/50 backdrop-blur-sm overflow-hidden relative">
        <div className={`absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${accentFrom} ${accentTo}`} />
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1.5">
                {title}
              </p>
              <p className="text-2xl font-bold font-mono"><AnimatedCounter value={value} suffix="" /></p>
            </div>
            <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconColor}`}>
              <Icon className="h-5 w-5" />
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

// ── Status Badge ───────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    managed: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    removed: 'bg-red-500/10 text-red-500 border-red-500/20',
    planned: 'bg-sky-500/10 text-sky-500 border-sky-500/20',
  }
  return (
    <Badge variant="outline" className={`text-[10px] font-medium ${styles[status] || ''}`}>
      {status}
    </Badge>
  )
}

// ── Drift Badge ────────────────────────────────────────────────────────────

function DriftBadge({ detected }: { detected: boolean }) {
  if (detected) {
    return (
      <Badge variant="outline" className="text-[10px] font-medium bg-amber-500/10 text-amber-500 border-amber-500/20 gap-1">
        <AlertTriangle className="h-3 w-3" />
        Drift
      </Badge>
    )
  }
  return (
    <Badge variant="outline" className="text-[10px] font-medium bg-emerald-500/10 text-emerald-500 border-emerald-500/20 gap-1">
      <CheckCircle2 className="h-3 w-3" />
      Clean
    </Badge>
  )
}

// ── Resource Type Breakdown ────────────────────────────────────────────────

function ResourceTypeBreakdown({
  typeBreakdown,
}: {
  typeBreakdown: Record<string, number>
}) {
  const sorted = useMemo(() => {
    return Object.entries(typeBreakdown)
      .map(([type, count]) => ({ type, count }))
      .sort((a, b) => b.count - a.count)
  }, [typeBreakdown])

  const maxCount = sorted.length > 0 ? sorted[0].count : 1

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-sm font-semibold">Resource Types</CardTitle>
            <CardDescription className="text-xs">Distribution by resource type</CardDescription>
          </div>
          <Layers className="h-4 w-4 text-muted-foreground" />
        </div>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <div className="space-y-2.5">
          {sorted.map(({ type, count }) => {
            const config = getResourceConfig(type)
            const Icon = config.icon
            const percentage = Math.round((count / maxCount) * 100)
            return (
              <div key={type} className="group">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className={`flex h-5 w-5 items-center justify-center rounded shrink-0 ${config.color}`}>
                      <Icon className="h-3 w-3" />
                    </div>
                    <span className="text-[11px] font-medium truncate">{config.label}</span>
                    <span className="text-[9px] text-muted-foreground font-mono hidden sm:inline">
                      {type}
                    </span>
                  </div>
                  <span className="text-xs font-mono font-medium shrink-0 ml-2">{count}</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-muted/50 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    transition={{ duration: 0.6, delay: 0.1 }}
                    className="h-full rounded-full bg-gradient-to-r from-teal-500 to-emerald-500"
                  />
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}

// ── Region Distribution ────────────────────────────────────────────────────

function RegionDistribution({
  regionBreakdown,
}: {
  regionBreakdown: Record<string, number>
}) {
  const sorted = useMemo(() => {
    return Object.entries(regionBreakdown)
      .map(([region, count]) => ({ region, count }))
      .sort((a, b) => b.count - a.count)
  }, [regionBreakdown])

  const totalResources = sorted.reduce((sum, r) => sum + r.count, 0)

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-sm font-semibold">Region Distribution</CardTitle>
            <CardDescription className="text-xs">Resources deployed per region</CardDescription>
          </div>
          <MapPin className="h-4 w-4 text-muted-foreground" />
        </div>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {sorted.map(({ region, count }) => {
            const pct = totalResources > 0 ? Math.round((count / totalResources) * 100) : 0
            return (
              <div
                key={region}
                className="flex items-center justify-between rounded-lg bg-muted/30 px-3 py-2.5 hover:bg-muted/50 transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[11px] font-mono font-medium truncate">{region}</p>
                    <p className="text-[9px] text-muted-foreground">{count} resources</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0 ml-2">
                  <span className="text-[10px] text-muted-foreground font-mono">{pct}%</span>
                  <span className="text-xs font-mono font-medium">{count}</span>
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}

// ── Resource Row ───────────────────────────────────────────────────────────

function ResourceRow({
  resource,
  index,
  onEdit,
  onDelete,
}: {
  resource: TerraformResource
  index: number
  onEdit: (r: TerraformResource) => void
  onDelete: (r: TerraformResource) => void
}) {
  const config = getResourceConfig(resource.resourceType)
  const Icon = config.icon

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, delay: index * 0.02 }}
      className="group flex items-center gap-3 px-4 py-3 hover:bg-muted/30 transition-colors border-b border-border/30 last:border-0"
    >
      {/* Resource type icon */}
      <div className={`flex h-8 w-8 items-center justify-center rounded-lg shrink-0 ${config.color}`}>
        <Icon className="h-4 w-4" />
      </div>

      {/* Resource name + type */}
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold truncate">{resource.resourceName}</p>
        <p className="text-[10px] text-muted-foreground font-mono truncate">{resource.address}</p>
      </div>

      {/* Status */}
      <div className="hidden sm:block shrink-0">
        <StatusBadge status={resource.status} />
      </div>

      {/* Region */}
      <div className="hidden md:flex items-center gap-1 text-muted-foreground shrink-0">
        <MapPin className="h-3 w-3" />
        <span className="text-[10px] font-mono">{resource.region}</span>
      </div>

      {/* Drift */}
      <div className="hidden lg:block shrink-0">
        <DriftBadge detected={resource.driftDetected} />
      </div>

      {/* Workspace */}
      <div className="hidden xl:flex items-center gap-1 shrink-0">
        <GitBranch className="h-3 w-3 text-muted-foreground" />
        <span className="text-[10px] font-mono text-muted-foreground">{resource.workspace}</span>
      </div>

      {/* Last Applied */}
      <div className="hidden lg:flex items-center gap-1 text-muted-foreground shrink-0">
        <Clock className="h-3 w-3" />
        <span className="text-[10px] font-mono">{resource.lastApplied}</span>
      </div>

      {/* Applied By */}
      <div className="hidden xl:block shrink-0">
        <span className="text-[10px] text-muted-foreground">{resource.appliedBy}</span>
      </div>

      {/* Actions */}
      <div className="card-actions-hidden flex items-center gap-0.5 shrink-0 ml-1">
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
    </motion.div>
  )
}

// ── Form Data ──────────────────────────────────────────────────────────────

interface TerraformFormData {
  resourceType: string
  resourceName: string
  address: string
  region: string
  workspace: string
  appliedBy: string
  status: string
}

const defaultFormData: TerraformFormData = {
  resourceType: 'aws_instance',
  resourceName: '',
  address: '',
  region: 'us-east-1',
  workspace: 'production',
  appliedBy: '',
  status: 'managed',
}

// ── Main Page ──────────────────────────────────────────────────────────────

export function TerraformPage() {
  const [resources, setResources] = useState<TerraformResource[]>([])
  const [summary, setSummary] = useState<Summary>({ total: 0, managed: 0, removed: 0, planned: 0, drifted: 0 })
  const [typeBreakdown, setTypeBreakdown] = useState<Record<string, number>>({})
  const [regionBreakdown, setRegionBreakdown] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [search, setSearch] = useState('')
  const [workspaceFilter, setWorkspaceFilter] = useState<string>('all')

  // CRUD state
  const [crudOpen, setCrudOpen] = useState(false)
  const [crudMode, setCrudMode] = useState<'create' | 'edit' | 'delete'>('create')
  const [selectedResource, setSelectedResource] = useState<TerraformResource | null>(null)
  const [formData, setFormData] = useState<TerraformFormData>(defaultFormData)
  const { toast } = useToast()

  // ── Fetch data ───────────────────────────────────────────────────────
  const fetchData = useCallback(async () => {
    try {
      const params = new URLSearchParams()
      if (statusFilter !== 'all') params.set('status', statusFilter)
      if (workspaceFilter !== 'all') params.set('workspace', workspaceFilter)
      if (search.trim()) params.set('search', search.trim())

      const query = params.toString() ? `?${params.toString()}` : ''
      const res = await fetch(`/api/terraform${query}`)
      if (res.ok) {
        const json = await res.json()
        setResources(json.resources || [])
        setSummary(json.summary || { total: 0, managed: 0, removed: 0, planned: 0, drifted: 0 })
        setTypeBreakdown(json.typeBreakdown || {})
        setRegionBreakdown(json.regionBreakdown || {})
      }
    } catch (error) {
      console.error('Failed to fetch terraform data:', error)
    } finally {
      setLoading(false)
    }
  }, [statusFilter, workspaceFilter, search])

  // Fetch full summary (no filters) for KPI cards
  const fetchFullSummary = useCallback(async () => {
    try {
      const res = await fetch('/api/terraform')
      if (res.ok) {
        const json = await res.json()
        setSummary(json.summary || { total: 0, managed: 0, removed: 0, planned: 0, drifted: 0 })
        setTypeBreakdown(json.typeBreakdown || {})
        setRegionBreakdown(json.regionBreakdown || {})
      }
    } catch {
      // silent
    }
  }, [])

  useEffect(() => {
    fetchData()
    fetchFullSummary()
  }, [fetchData, fetchFullSummary])

  // ── Computed values ──────────────────────────────────────────────────
  const workspaces = useMemo(() => {
    const ws = new Set(resources.map((r) => r.workspace))
    return Array.from(ws).sort()
  }, [resources])

  const uniqueWorkspaceCount = useMemo(() => {
    const ws = new Set(resources.map((r) => r.workspace))
    return ws.size
  }, [resources])

  // ── CRUD handlers ────────────────────────────────────────────────────
  const handleAdd = () => {
    setFormData(defaultFormData)
    setSelectedResource(null)
    setCrudMode('create')
    setCrudOpen(true)
  }

  const handleEdit = (resource: TerraformResource) => {
    setSelectedResource(resource)
    setFormData({
      resourceType: resource.resourceType,
      resourceName: resource.resourceName,
      address: resource.address,
      region: resource.region,
      workspace: resource.workspace,
      appliedBy: resource.appliedBy,
      status: resource.status,
    })
    setCrudMode('edit')
    setCrudOpen(true)
  }

  const handleDelete = (resource: TerraformResource) => {
    setSelectedResource(resource)
    setCrudMode('delete')
    setCrudOpen(true)
  }

  const handleSubmit = async () => {
    if (!formData.resourceName.trim()) {
      toast({ title: 'Validation Error', description: 'Resource name is required', variant: 'destructive' })
      return
    }

    try {
      const payload = {
        resourceType: formData.resourceType,
        resourceName: formData.resourceName,
        address: formData.address || formData.resourceType + '.' + formData.resourceName.replace(/\s+/g, '-').toLowerCase(),
        region: formData.region,
        workspace: formData.workspace,
        appliedBy: formData.appliedBy || 'Ansh Sharma',
        status: formData.status,
      }

      if (crudMode === 'create') {
        const res = await fetch('/api/terraform', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
        if (!res.ok) throw new Error('Failed to create')
        toast({ title: 'Resource Created', description: `${payload.resourceName} added to workspace` })
      } else if (crudMode === 'edit' && selectedResource) {
        const res = await fetch(`/api/terraform?id=${selectedResource.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
        if (!res.ok) throw new Error('Failed to update')
        toast({ title: 'Resource Updated', description: `${payload.resourceName} has been updated` })
      }
      setCrudOpen(false)
      fetchData()
      fetchFullSummary()
    } catch {
      toast({ title: 'Error', description: `Failed to ${crudMode} resource`, variant: 'destructive' })
    }
  }

  const handleDeleteConfirm = async () => {
    if (!selectedResource) return
    try {
      const res = await fetch(`/api/terraform?id=${selectedResource.id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to delete')
      toast({ title: 'Resource Removed', description: `${selectedResource.resourceName} deleted from state` })
      setCrudOpen(false)
      fetchData()
      fetchFullSummary()
    } catch {
      toast({ title: 'Error', description: 'Failed to delete resource', variant: 'destructive' })
    }
  }

  // ── Loading skeleton ─────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <Skeleton className="h-8 w-48 mb-1" />
            <Skeleton className="h-4 w-72" />
          </div>
          <Skeleton className="h-9 w-32" />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Skeleton className="h-64 rounded-xl" />
          <Skeleton className="h-64 rounded-xl" />
        </div>
        <div className="flex gap-3">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-9 w-32" />
          <Skeleton className="h-9 w-32" />
        </div>
        <div className="rounded-xl border border-border/50">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 p-4 border-b border-border/30">
              <Skeleton className="h-8 w-8 rounded-lg" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-3.5 w-36" />
                <Skeleton className="h-3 w-56" />
              </div>
              <Skeleton className="h-5 w-16 rounded-full" />
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  // ── Render ───────────────────────────────────────────────────────────
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="space-y-6 page-accent-terraform"
    >
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-animated-gradient">Terraform State</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Infrastructure as Code state management and drift detection
          </p>
        </div>
        <Button size="sm" onClick={handleAdd} className="gap-1.5">
          <Plus className="h-4 w-4" />
          Add Resource
        </Button>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Total Resources"
          value={summary.total}
          icon={Blocks}
          iconColor="text-foreground bg-muted/80"
          accentFrom="from-emerald-500"
          accentTo="via-teal-500"
          delay={0}
        />
        <KpiCard
          title="Managed"
          value={summary.managed}
          icon={CheckCircle2}
          iconColor="text-emerald-500 bg-emerald-500/10"
          accentFrom="from-emerald-400"
          accentTo="to-emerald-600"
          delay={0.05}
        />
        <KpiCard
          title="Drift Detected"
          value={summary.drifted}
          icon={AlertTriangle}
          iconColor="text-amber-500 bg-amber-500/10"
          accentFrom="from-amber-400"
          accentTo="to-red-500"
          delay={0.1}
        />
        <KpiCard
          title="Workspaces"
          value={uniqueWorkspaceCount}
          icon={GitBranch}
          iconColor="text-violet-500 bg-violet-500/10"
          accentFrom="from-violet-500"
          accentTo="to-purple-500"
          delay={0.15}
        />
      </div>

      {/* Drift Alert Banner */}
      {summary.drifted > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Card className="border-amber-500/30 bg-amber-500/5">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10">
                  <AlertTriangle className="h-4 w-4 text-amber-500" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-amber-700 dark:text-amber-400">
                    Configuration Drift Detected
                  </p>
                  <p className="text-xs text-amber-600/80 dark:text-amber-400/70">
                    {summary.drifted} resource{summary.drifted > 1 ? 's' : ''} {summary.drifted > 1 ? 'have' : 'has'} drifted from the desired state. Run <span className="font-mono font-medium">terraform plan</span> to review changes.
                  </p>
                </div>
                <Button variant="outline" size="sm" className="shrink-0 text-xs gap-1.5 h-8 border-amber-500/30 text-amber-600 dark:text-amber-400 hover:bg-amber-500/10">
                  <RefreshCw className="h-3.5 w-3.5" />
                  Run Plan
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Resource Type + Region Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          <ResourceTypeBreakdown typeBreakdown={typeBreakdown} />
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.25 }}
        >
          <RegionDistribution regionBreakdown={regionBreakdown} />
        </motion.div>
      </div>

      {/* Filters Row */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.3 }}
        className="flex flex-col sm:flex-row gap-3"
      >
        {/* Search */}
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, address, or type..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-9 text-xs"
          />
        </div>

        {/* Status filter tabs */}
        <div className="flex gap-1.5 flex-wrap">
          {(['all', 'managed', 'removed', 'planned'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-200 ${
                statusFilter === s
                  ? 'bg-primary/15 text-primary border border-primary/30 shadow-sm shadow-primary/10'
                  : 'bg-muted/50 text-muted-foreground hover:bg-muted border border-transparent'
              }`}
            >
              {s === 'all'
                ? `All (${summary.total})`
                : `${s.charAt(0).toUpperCase() + s.slice(1)} (${
                    s === 'managed' ? summary.managed : s === 'removed' ? summary.removed : summary.planned
                  })`}
            </button>
          ))}
        </div>

        {/* Workspace filter */}
        <Select value={workspaceFilter} onValueChange={setWorkspaceFilter}>
          <SelectTrigger className="h-9 w-[160px] text-xs">
            <GitBranch className="h-3.5 w-3.5 mr-1.5 text-muted-foreground" />
            <SelectValue placeholder="Workspace" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Workspaces</SelectItem>
            {workspaces.map((ws) => (
              <SelectItem key={ws} value={ws}>
                {ws}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </motion.div>

      {/* Resource Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.35 }}
      >
        <Card className="border-border/50 bg-card/50 backdrop-blur-sm overflow-hidden">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CardTitle className="text-sm font-semibold">State Resources</CardTitle>
                <Badge variant="outline" className="text-[10px] font-mono px-1.5 py-0">
                  {resources.length}
                </Badge>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 text-[10px] gap-1 px-2 text-muted-foreground"
                onClick={() => {
                  setLoading(true)
                  fetchData()
                  fetchFullSummary()
                }}
              >
                <RefreshCw className="h-3 w-3" />
                Refresh
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {/* Table header */}
            <div className="hidden lg:grid lg:grid-cols-[2fr_80px_100px_80px_90px_90px_80px_80px_80px] items-center gap-3 px-4 py-2.5 bg-muted/30 border-b border-border/50 text-[10px] text-muted-foreground uppercase tracking-wider font-medium">
              <span>Resource</span>
              <span>Type</span>
              <span>Status</span>
              <span>Region</span>
              <span>Drift</span>
              <span>Workspace</span>
              <span>Last Applied</span>
              <span>Applied By</span>
              <span className="text-right">Actions</span>
            </div>

            {/* Resource list */}
            <ScrollArea className="max-h-[480px]">
              {resources.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
                  <Blocks className="h-10 w-10 mb-3 opacity-30" />
                  <p className="text-sm font-medium">No resources found</p>
                  <p className="text-xs mt-1">Try adjusting your filters or add a new resource</p>
                </div>
              ) : (
                resources.map((resource, index) => (
                  <ResourceRow
                    key={resource.id}
                    resource={resource}
                    index={index}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                  />
                ))
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      </motion.div>

      {/* State Summary Footer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, delay: 0.4 }}
      >
        <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-4 flex-wrap">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-emerald-500" />
                  <span className="text-[10px] text-muted-foreground">
                    Managed: <span className="font-mono font-medium text-foreground">{summary.managed}</span>
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-red-500" />
                  <span className="text-[10px] text-muted-foreground">
                    Removed: <span className="font-mono font-medium text-foreground">{summary.removed}</span>
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-sky-500" />
                  <span className="text-[10px] text-muted-foreground">
                    Planned: <span className="font-mono font-medium text-foreground">{summary.planned}</span>
                  </span>
                </div>
                <Separator orientation="vertical" className="h-4 hidden sm:block" />
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-amber-500" />
                  <span className="text-[10px] text-muted-foreground">
                    Drifted: <span className="font-mono font-medium text-amber-500">{summary.drifted}</span>
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                <Shield className="h-3.5 w-3.5" />
                <span>State version managed via Terraform Cloud</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* CRUD Dialog */}
      <CrudDialog
        open={crudOpen}
        onOpenChange={setCrudOpen}
        title="Terraform Resource"
        mode={crudMode}
        onSubmit={handleSubmit}
        onDelete={handleDeleteConfirm}
        submitLabel={crudMode === 'edit' ? 'Save Changes' : 'Add Resource'}
        description={
          crudMode === 'edit'
            ? `Editing ${selectedResource?.resourceName}`
            : 'Add a new resource to your Terraform state'
        }
      >
        <FormField label="Resource Type" required>
          <Select value={formData.resourceType} onValueChange={(v) => setFormData((f) => ({ ...f, resourceType: v }))}>
            <SelectTrigger className="h-8 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {RESOURCE_TYPES.map((type) => {
                const config = getResourceConfig(type)
                return (
                  <SelectItem key={type} value={type}>
                    <span className="flex items-center gap-2">
                      <config.icon className="h-3.5 w-3.5 text-muted-foreground" />
                      {config.label}
                    </span>
                  </SelectItem>
                )
              })}
            </SelectContent>
          </Select>
        </FormField>

        <div className="grid grid-cols-2 gap-4">
          <FormField label="Resource Name" required>
            <Input
              value={formData.resourceName}
              onChange={(e) => setFormData((f) => ({ ...f, resourceName: e.target.value }))}
              placeholder="e.g. web-server-prod"
              className="h-8 text-xs"
            />
          </FormField>
          <FormField label="Address">
            <Input
              value={formData.address}
              onChange={(e) => setFormData((f) => ({ ...f, address: e.target.value }))}
              placeholder="e.g. aws_instance.web"
              className="h-8 text-xs font-mono"
            />
          </FormField>
          <FormField label="Region">
            <Select value={formData.region} onValueChange={(v) => setFormData((f) => ({ ...f, region: v }))}>
              <SelectTrigger className="h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {AWS_REGIONS.map((r) => (
                  <SelectItem key={r} value={r}>
                    {r}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>
          <FormField label="Workspace">
            <Select value={formData.workspace} onValueChange={(v) => setFormData((f) => ({ ...f, workspace: v }))}>
              <SelectTrigger className="h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {WORKSPACES.map((ws) => (
                  <SelectItem key={ws} value={ws}>
                    {ws}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>
          <FormField label="Applied By">
            <Input
              value={formData.appliedBy}
              onChange={(e) => setFormData((f) => ({ ...f, appliedBy: e.target.value }))}
              placeholder="e.g. Ansh Sharma"
              className="h-8 text-xs"
            />
          </FormField>
          <FormField label="Status">
            <Select value={formData.status} onValueChange={(v) => setFormData((f) => ({ ...f, status: v }))}>
              <SelectTrigger className="h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="managed">Managed</SelectItem>
                <SelectItem value="removed">Removed</SelectItem>
                <SelectItem value="planned">Planned</SelectItem>
              </SelectContent>
            </Select>
          </FormField>
        </div>
      </CrudDialog>
    </motion.div>
  )
}
