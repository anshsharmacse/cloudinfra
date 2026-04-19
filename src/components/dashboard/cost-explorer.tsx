'use client'

import React from 'react'
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { motion } from 'framer-motion'
import {
  TrendingDown,
  Database,
  HardDrive,
  Cpu,
  ArrowDownRight,
  AlertTriangle,
  Zap,
  Sparkles,
  Target,
  Layers,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'

// ─── Data ─────────────────────────────────────────────────────────────────

const monthlySpendData = [
  { month: 'Oct', spend: 1280 },
  { month: 'Nov', spend: 1420 },
  { month: 'Dec', spend: 1510 },
  { month: 'Jan', spend: 1390 },
  { month: 'Feb', spend: 1496 },
  { month: 'Mar', spend: 1380 },
]

const costByServiceData = [
  { service: 'API Gateway', cost: 420, fill: 'oklch(0.65 0.19 160)' },
  { service: 'User Service', cost: 380, fill: 'oklch(0.60 0.22 155)' },
  { service: 'Payment Service', cost: 310, fill: 'oklch(0.55 0.20 165)' },
  { service: 'Auth Service', cost: 195, fill: 'oklch(0.70 0.16 162)' },
  { service: 'Notification Svc', cost: 125, fill: 'oklch(0.65 0.15 170)' },
  { service: 'Storage Service', cost: 86, fill: 'oklch(0.72 0.18 158)' },
]

const spendConfig: ChartConfig = {
  spend: {
    label: 'Monthly Spend',
    color: 'oklch(0.65 0.19 160)',
  },
}

interface OptimizationTip {
  icon: React.ElementType
  title: string
  description: string
  savings: string
  priority: 'High' | 'Medium' | 'Low'
}

const optimizationTips: OptimizationTip[] = [
  {
    icon: Cpu,
    title: 'Right-size EC2 instances',
    description:
      '3 instances are consistently below 15% CPU utilization. Downgrading from m5.xlarge to m5.large can reduce compute costs.',
    savings: '$142/mo',
    priority: 'High',
  },
  {
    icon: Database,
    title: 'Switch to reserved RDS instances',
    description:
      'Your primary database has been running 24/7 for 6+ months. Converting to a 1-year reserved instance offers significant savings.',
    savings: '$89/mo',
    priority: 'High',
  },
  {
    icon: HardDrive,
    title: 'Enable S3 Intelligent-Tiering',
    description:
      '42% of S3 objects haven\'t been accessed in 30+ days. Intelligent-Tiering automatically moves them to lower-cost storage classes.',
    savings: '$34/mo',
    priority: 'Medium',
  },
  {
    icon: Layers,
    title: 'Consolidate CloudWatch log groups',
    description:
      'Redundant log groups are generating duplicate metric filters. Merging overlapping groups reduces ingestion and storage costs.',
    savings: '$12/mo',
    priority: 'Low',
  },
]

interface CostAnomaly {
  id: string
  service: string
  description: string
  severity: 'high' | 'medium'
  change: string
  date: string
}

const anomalies: CostAnomaly[] = [
  {
    id: 'a1',
    service: 'API Gateway',
    description: 'Data transfer costs spiked due to increased cross-region traffic',
    severity: 'high',
    change: '+40%',
    date: 'Mar 15',
  },
  {
    id: 'a2',
    service: 'Payment Service',
    description: 'EBS read/write IOPS exceeded provisioned baseline by 2.3×',
    severity: 'medium',
    change: '+130%',
    date: 'Mar 12',
  },
  {
    id: 'a3',
    service: 'Lambda Functions',
    description: 'Cold start invocations increased due to under-provisioned concurrency',
    severity: 'medium',
    change: '+210%',
    date: 'Mar 8',
  },
]

// ─── Helpers ──────────────────────────────────────────────────────────────

function PriorityBadge({ priority }: { priority: 'High' | 'Medium' | 'Low' }) {
  const styles: Record<string, string> = {
    High: 'bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/25',
    Medium: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/25',
    Low: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/25',
  }
  return (
    <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${styles[priority]}`}>
      {priority}
    </Badge>
  )
}

function AnomalySeverityDot({ severity }: { severity: 'high' | 'medium' }) {
  return (
    <div
      className={`h-2 w-2 rounded-full flex-shrink-0 ${
        severity === 'high' ? 'bg-red-500 animate-pulse' : 'bg-amber-500'
      }`}
    />
  )
}

// ─── Sub-components ───────────────────────────────────────────────────────

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.05,
    },
  },
}

const cardVariants = {
  hidden: { opacity: 0, y: 24, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.45, ease: [0.25, 0.46, 0.45, 0.94] },
  },
}

function MonthlySpendTrend() {
  const totalSpend = monthlySpendData.reduce((s, d) => s + d.spend, 0)
  const avgSpend = Math.round(totalSpend / monthlySpendData.length)
  const lastMonth = monthlySpendData[monthlySpendData.length - 1].spend
  const prevMonth = monthlySpendData[monthlySpendData.length - 2].spend
  const trendPct = (((lastMonth - prevMonth) / prevMonth) * 100).toFixed(1)

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm card-hover-transition">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-sm font-semibold">Monthly Spend Trend</CardTitle>
            <CardDescription className="text-xs">6-month rolling window</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-[10px] px-1.5 py-0">
              Avg ${avgSpend.toLocaleString()}/mo
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex items-baseline gap-2 mb-4">
          <span className="text-2xl font-bold font-mono">${lastMonth.toLocaleString()}</span>
          <span className="text-xs text-muted-foreground">this month</span>
          <div className="flex items-center gap-0.5 ml-auto">
            <ArrowDownRight className="h-3 w-3 text-emerald-500" />
            <span className="text-xs text-emerald-500 font-medium">{trendPct}%</span>
          </div>
        </div>
        <ChartContainer config={spendConfig} className="h-[180px] w-full">
          <AreaChart data={monthlySpendData} margin={{ top: 4, right: 4, left: -16, bottom: 0 }}>
            <defs>
              <linearGradient id="costAreaGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="oklch(0.65 0.19 160)" stopOpacity={0.35} />
                <stop offset="50%" stopColor="oklch(0.65 0.19 160)" stopOpacity={0.15} />
                <stop offset="100%" stopColor="oklch(0.65 0.19 160)" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="oklch(1 0 0 / 5%)"
              vertical={false}
            />
            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 10 }}
              stroke="oklch(0.5 0 0)"
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 10 }}
              stroke="oklch(0.5 0 0)"
              tickFormatter={(v: number) => `$${(v / 1000).toFixed(1)}k`}
              width={42}
            />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Area
              type="monotone"
              dataKey="spend"
              stroke="oklch(0.65 0.19 160)"
              strokeWidth={2}
              fill="url(#costAreaGradient)"
              animationDuration={1200}
              dot={{ r: 3, fill: 'oklch(0.65 0.19 160)', strokeWidth: 0 }}
              activeDot={{ r: 5, stroke: 'oklch(0.65 0.19 160)', strokeWidth: 2, fill: 'white' }}
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

function CostByServiceChart() {
  const totalCost = costByServiceData.reduce((s, d) => s + d.cost, 0)

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm card-hover-transition">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-sm font-semibold">Cost by Service</CardTitle>
            <CardDescription className="text-xs">Current month breakdown</CardDescription>
          </div>
          <Badge variant="outline" className="text-[10px] px-1.5 py-0">
            ${totalCost.toLocaleString()} total
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <ResponsiveContainer width="100%" height={200}>
          <BarChart
            data={costByServiceData}
            layout="vertical"
            margin={{ top: 0, right: 16, left: 0, bottom: 0 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="oklch(1 0 0 / 5%)"
              horizontal={false}
            />
            <XAxis
              type="number"
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 10, fill: 'oklch(0.5 0 0)' }}
              tickFormatter={(v: number) => `$${v}`}
              width={44}
            />
            <YAxis
              type="category"
              dataKey="service"
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 10, fill: 'oklch(0.5 0 0)' }}
              width={100}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'oklch(0.98 0 0)',
                border: '1px solid oklch(0.88 0 0)',
                borderRadius: '8px',
                fontSize: '12px',
                boxShadow: '0 4px 12px oklch(0 0 0 / 8%)',
              }}
              formatter={(value: number) => [`$${value}`, 'Cost']}
            />
            {costByServiceData.map((entry, index) => (
              <Bar
                key={`svc-${index}`}
                dataKey="cost"
                fill={entry.fill}
                radius={[0, 4, 4, 0]}
                barSize={18}
                animationDuration={800}
                animationBegin={index * 100}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

function OptimizationSuggestions() {
  const totalSavings = optimizationTips.reduce((s, t) => {
    const val = parseInt(t.savings.replace(/[^0-9]/g, ''), 10)
    return s + val
  }, 0)

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm card-hover-transition">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-sm font-semibold">Optimization Suggestions</CardTitle>
            <CardDescription className="text-xs">
              {optimizationTips.length} actionable recommendations
            </CardDescription>
          </div>
          <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-emerald-500/10 border border-emerald-500/20">
            <Sparkles className="h-3 w-3 text-emerald-500" />
            <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
              Save ${totalSavings}/mo
            </span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-2.5">
          {optimizationTips.map((tip, i) => {
            const Icon = tip.icon
            return (
              <motion.div
                key={tip.title}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.35, delay: i * 0.08 }}
                className="flex items-start gap-3 p-3 rounded-lg bg-muted/20 hover:bg-muted/30 transition-colors group cursor-default"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 flex-shrink-0 mt-0.5 group-hover:bg-emerald-500/15 transition-colors">
                  <Icon className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-xs font-semibold truncate">{tip.title}</span>
                    <PriorityBadge priority={tip.priority} />
                  </div>
                  <p className="text-[11px] text-muted-foreground leading-relaxed mb-1.5">
                    {tip.description}
                  </p>
                  <div className="flex items-center gap-1">
                    <ArrowDownRight className="h-3 w-3 text-emerald-500" />
                    <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                      Save {tip.savings}
                    </span>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}

function BudgetUtilization() {
  const budget = 2000
  const spent = 1496
  const pct = Math.round((spent / budget) * 100)
  const remaining = budget - spent

  const colorClass =
    pct < 70
      ? '[&>[data-slot=progress-indicator]]:bg-emerald-500'
      : pct < 90
        ? '[&>[data-slot=progress-indicator]]:bg-amber-500'
        : '[&>[data-slot=progress-indicator]]:bg-red-500'

  const statusColor =
    pct < 70
      ? 'text-emerald-500'
      : pct < 90
        ? 'text-amber-500'
        : 'text-red-500'

  const statusBg =
    pct < 70
      ? 'bg-emerald-500/10 border-emerald-500/20'
      : pct < 90
        ? 'bg-amber-500/10 border-amber-500/20'
        : 'bg-red-500/10 border-red-500/20'

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm card-hover-transition">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-sm font-semibold">Budget Utilization</CardTitle>
            <CardDescription className="text-xs">March 2025 billing period</CardDescription>
          </div>
          <div className={`flex items-center gap-1.5 px-2 py-1 rounded-md border ${statusBg}`}>
            <Target className="h-3 w-3" />
            <span className={`text-[10px] font-semibold ${statusColor}`}>
              On Track
            </span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-4">
          {/* Progress bar */}
          <div>
            <div className="flex items-baseline justify-between mb-2">
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-bold font-mono">${spent.toLocaleString()}</span>
                <span className="text-xs text-muted-foreground">/ ${budget.toLocaleString()}</span>
              </div>
              <span className={`text-sm font-bold ${statusColor}`}>{pct}%</span>
            </div>
            <Progress value={pct} className={`h-3 ${colorClass}`} />
            <div className="flex justify-between mt-1.5">
              <span className="text-[10px] text-muted-foreground">$0</span>
              <span className="text-[10px] text-muted-foreground">${budget.toLocaleString()}</span>
            </div>
          </div>

          {/* Breakdown cards */}
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-lg bg-muted/30 p-2.5 text-center">
              <p className="text-[10px] text-muted-foreground mb-1">Spent</p>
              <p className="text-sm font-bold font-mono">${spent.toLocaleString()}</p>
            </div>
            <div className="rounded-lg bg-emerald-500/5 border border-emerald-500/15 p-2.5 text-center">
              <p className="text-[10px] text-muted-foreground mb-1">Remaining</p>
              <p className="text-sm font-bold font-mono text-emerald-600 dark:text-emerald-400">
                ${remaining.toLocaleString()}
              </p>
            </div>
            <div className="rounded-lg bg-muted/30 p-2.5 text-center">
              <p className="text-[10px] text-muted-foreground mb-1">Daily Avg</p>
              <p className="text-sm font-bold font-mono">
                ${Math.round(spent / 15)}
              </p>
            </div>
          </div>

          {/* Forecast */}
          <div className="rounded-lg bg-muted/20 p-3 border border-border/30">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingDown className="h-3.5 w-3.5 text-emerald-500" />
                <span className="text-xs font-medium">Projected month-end</span>
              </div>
              <span className="text-xs font-bold font-mono text-emerald-600 dark:text-emerald-400">
                $1,928
              </span>
            </div>
            <p className="text-[10px] text-muted-foreground mt-1">
              Based on current daily spend rate · ${Math.round((budget - 1928) / budget * 100)}% under budget
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function CostAnomalyDetection() {
  const highCount = anomalies.filter((a) => a.severity === 'high').length
  const medCount = anomalies.filter((a) => a.severity === 'medium').length

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm card-hover-transition">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-sm font-semibold">Anomaly Detection</CardTitle>
            <CardDescription className="text-xs">AI-powered cost spike alerts</CardDescription>
          </div>
          <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-red-500/10 border border-red-500/20">
            <Zap className="h-3 w-3 text-red-500" />
            <span className="text-[10px] font-semibold text-red-600 dark:text-red-400">
              {anomalies.length} anomalies
            </span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        {/* Summary strip */}
        <div className="flex items-center gap-3 mb-3 p-2.5 rounded-lg bg-red-500/5 border border-red-500/15">
          <AlertTriangle className="h-4 w-4 text-red-500 flex-shrink-0" />
          <p className="text-xs text-muted-foreground">
            <span className="font-semibold text-foreground">{anomalies.length} anomalies detected</span>{' '}
            this month — {highCount} high severity, {medCount} medium severity
          </p>
        </div>

        {/* Anomaly list */}
        <div className="space-y-2">
          {anomalies.map((anomaly, i) => (
            <motion.div
              key={anomaly.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.08 }}
              className="flex items-start gap-3 p-2.5 rounded-lg bg-muted/20 hover:bg-muted/30 transition-colors cursor-default"
            >
              <AnomalySeverityDot severity={anomaly.severity} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-0.5">
                  <span className="text-xs font-semibold truncate">{anomaly.service}</span>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span
                      className={`text-[10px] font-bold ${
                        anomaly.severity === 'high'
                          ? 'text-red-500'
                          : 'text-amber-500'
                      }`}
                    >
                      {anomaly.change}
                    </span>
                    <span className="text-[10px] text-muted-foreground font-mono">
                      {anomaly.date}
                    </span>
                  </div>
                </div>
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  {anomaly.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Footer */}
        <div className="mt-3 pt-3 border-t border-border/30">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <div className="h-2 w-2 rounded-full bg-red-500" />
                <span className="text-[10px] text-muted-foreground">High ({highCount})</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="h-2 w-2 rounded-full bg-amber-500" />
                <span className="text-[10px] text-muted-foreground">Medium ({medCount})</span>
              </div>
            </div>
            <Badge
              variant="outline"
              className="text-[10px] px-1.5 py-0 badge-glow-success bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25"
            >
              Auto-monitored
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────

export function CostExplorer() {
  return (
    <motion.section
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
      aria-label="Cost Explorer"
    >
      {/* Section header */}
      <motion.div variants={cardVariants}>
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500/15 to-teal-500/5 border border-emerald-500/20 shadow-sm shadow-emerald-500/5">
            <TrendingDown className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div>
            <h2 className="text-lg font-bold tracking-tight text-animated-gradient">
              Cost Explorer
            </h2>
            <p className="text-xs text-muted-foreground">
              Detailed cloud spending analysis and optimization insights
            </p>
          </div>
        </div>
      </motion.div>

      {/* Row 1: Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <motion.div variants={cardVariants}>
          <MonthlySpendTrend />
        </motion.div>
        <motion.div variants={cardVariants}>
          <CostByServiceChart />
        </motion.div>
      </div>

      {/* Row 2: Budget + Optimization + Anomaly */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <motion.div variants={cardVariants} className="lg:col-span-1">
          <BudgetUtilization />
        </motion.div>
        <motion.div variants={cardVariants} className="lg:col-span-1">
          <CostAnomalyDetection />
        </motion.div>
        <motion.div variants={cardVariants} className="lg:col-span-1">
          <OptimizationSuggestions />
        </motion.div>
      </div>
    </motion.section>
  )
}
