'use client'

import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Blocks, GitGraph, Construction, ArrowRight } from 'lucide-react'
import { useAppStore } from '@/lib/store'

const pageContent: Record<string, {
  title: string
  description: string
  icon: React.ElementType
  features: string[]
}> = {
  terraform: {
    title: 'Terraform State',
    description: 'Infrastructure as Code state management and visualization',
    icon: Blocks,
    features: [
      'Real-time Terraform state viewer',
      'Resource dependency graph',
      'Drift detection and compliance',
      'Plan/apply workflow integration',
      'State lock monitoring',
      'Multi-environment support',
    ],
  },
  traces: {
    title: 'Distributed Traces',
    description: 'OpenTelemetry trace visualization and analysis',
    icon: GitGraph,
    features: [
      'Distributed trace waterfall view',
      'Service dependency map',
      'Latency percentile analysis',
      'Error rate tracking per service',
      'Span detail inspection',
      'Trace search and filtering',
    ],
  },
}

export function ComingSoonPage({ view }: { view: 'terraform' | 'traces' }) {
  const { setCurrentView } = useAppStore()
  const content = pageContent[view]
  const Icon = content.icon

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{content.title}</h1>
        <p className="text-sm text-muted-foreground mt-1">{content.description}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Coming Soon Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/10 border border-amber-500/20">
                    <Construction className="h-5 w-5 text-amber-500" />
                  </div>
                  <div>
                    <CardTitle className="text-sm font-semibold">Coming Soon</CardTitle>
                    <CardDescription className="text-xs">This module is under development</CardDescription>
                  </div>
                </div>
                <Badge variant="outline" className="text-amber-500 border-amber-500/30 text-[10px]">
                  Planned
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                The {content.title.toLowerCase()} module is currently being built. It will provide powerful tools for monitoring and managing your infrastructure.
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setCurrentView('dashboard')}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:text-primary/80 transition-colors"
                >
                  Back to Dashboard
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Planned Features Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <Card className="border-border/50 bg-card/50 backdrop-blur-sm h-full">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 border border-primary/20">
                  <Icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-sm font-semibold">Planned Features</CardTitle>
                  <CardDescription className="text-xs">What&apos;s coming in this module</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2.5">
                {content.features.map((feature, i) => (
                  <div key={i} className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-muted/30 transition-colors">
                    <div className="flex h-5 w-5 items-center justify-center rounded-full bg-muted/80 shrink-0">
                      <span className="text-[10px] font-mono font-bold text-muted-foreground">{i + 1}</span>
                    </div>
                    <span className="text-xs text-foreground">{feature}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  )
}
