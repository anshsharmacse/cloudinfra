'use client'

import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { CheckCircle2, Loader2, Circle, GitBranch, Code, Hammer, TestTube, Layers, Rocket } from 'lucide-react'

interface DeploymentPipeline {
  service: string
  version: string
  currentStage: number
  stages: Array<{ name: string; key: string; icon: React.ElementType }>
}

const pipelines: DeploymentPipeline[] = [
  {
    service: 'notification-svc',
    version: 'v1.8.0',
    currentStage: 3,
    stages: [
      { name: 'Code', key: 'code', icon: Code },
      { name: 'Build', key: 'build', icon: Hammer },
      { name: 'Test', key: 'test', icon: TestTube },
      { name: 'Stage', key: 'stage', icon: Layers },
      { name: 'Deploy', key: 'deploy', icon: Rocket },
    ],
  },
  {
    service: 'api-gateway',
    version: 'v2.14.3',
    currentStage: 5,
    stages: [
      { name: 'Code', key: 'code', icon: Code },
      { name: 'Build', key: 'build', icon: Hammer },
      { name: 'Test', key: 'test', icon: TestTube },
      { name: 'Stage', key: 'stage', icon: Layers },
      { name: 'Deploy', key: 'deploy', icon: Rocket },
    ],
  },
]

function getStageStatus(pipeline: DeploymentPipeline, stageIndex: number): 'completed' | 'active' | 'pending' {
  if (stageIndex < pipeline.currentStage) return 'completed'
  if (stageIndex === pipeline.currentStage) return 'active'
  return 'pending'
}

function PipelineVisualization({ pipeline }: { pipeline: DeploymentPipeline }) {
  const isActive = pipeline.currentStage < pipeline.stages.length

  return (
    <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GitBranch className="h-4 w-4 text-muted-foreground" />
            <CardTitle className="text-sm font-semibold font-mono">{pipeline.service}</CardTitle>
            <span className="text-xs font-mono text-muted-foreground">{pipeline.version}</span>
          </div>
          {isActive ? (
            <span className="flex items-center gap-1.5 text-[10px] text-sky-500 font-medium">
              <Loader2 className="h-3 w-3 animate-spin" />
              Pipeline Running
            </span>
          ) : (
            <span className="flex items-center gap-1.5 text-[10px] text-emerald-500 font-medium">
              <CheckCircle2 className="h-3 w-3" />
              Deployed
            </span>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-0">
          {pipeline.stages.map((stage, idx) => {
            const status = getStageStatus(pipeline, idx)
            const Icon = stage.icon

            return (
              <div key={stage.key} className="flex items-center flex-1 last:flex-none">
                <div className="flex flex-col items-center gap-1.5">
                  <motion.div
                    initial={false}
                    animate={
                      status === 'active'
                        ? { scale: [1, 1.15, 1], boxShadow: ['0 0 0 0 rgba(14,165,233,0.4)', '0 0 0 8px rgba(14,165,233,0)', '0 0 0 0 rgba(14,165,233,0)'] }
                        : {}
                    }
                    transition={status === 'active' ? { duration: 1.5, repeat: Infinity } : {}}
                    className={`flex h-10 w-10 items-center justify-center rounded-lg border transition-colors ${
                      status === 'completed'
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500'
                        : status === 'active'
                        ? 'bg-sky-500/10 border-sky-500/30 text-sky-500'
                        : 'bg-muted/30 border-border/30 text-muted-foreground/40'
                    }`}
                  >
                    {status === 'completed' ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : status === 'active' ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Icon className="h-4 w-4" />
                    )}
                  </motion.div>
                  <span className={`text-[10px] font-medium ${
                    status === 'completed' ? 'text-emerald-500' : status === 'active' ? 'text-sky-500' : 'text-muted-foreground/50'
                  }`}>
                    {stage.name}
                  </span>
                </div>
                {idx < pipeline.stages.length - 1 && (
                  <div className="flex-1 mx-1">
                    <div className={`h-0.5 w-full rounded-full transition-colors ${
                      idx < pipeline.currentStage ? 'bg-emerald-500/50' : 'bg-border/30'
                    }`} />
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}

export function DeploymentPipelineVisualization() {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <GitBranch className="h-4 w-4 text-muted-foreground" />
        <h2 className="text-sm font-semibold">Active Pipelines</h2>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {pipelines.map((pipeline) => (
          <PipelineVisualization key={pipeline.service} pipeline={pipeline} />
        ))}
      </div>
    </div>
  )
}
