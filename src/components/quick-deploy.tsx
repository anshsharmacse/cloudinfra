'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Rocket, ChevronUp, Loader2, ChevronDown, Clock, CheckCircle2, XCircle, History } from 'lucide-react'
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
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'

const SERVICES = [
  'api-gateway',
  'auth-service',
  'user-service',
  'payment-service',
  'notification-svc',
  'search-service',
]

const ENVIRONMENTS = [
  { value: 'production', label: 'Production', color: 'text-red-500 bg-red-500/10 border-red-500/20' },
  { value: 'staging', label: 'Staging', color: 'text-amber-500 bg-amber-500/10 border-amber-500/20' },
  { value: 'development', label: 'Development', color: 'text-sky-500 bg-sky-500/10 border-sky-500/20' },
]

interface DeployHistoryEntry {
  id: string
  service: string
  version: string
  environment: string
  status: 'success' | 'failed' | 'deploying'
  timestamp: string
}

export function QuickDeploy() {
  const [open, setOpen] = useState(false)
  const [service, setService] = useState('')
  const [version, setVersion] = useState('')
  const [environment, setEnvironment] = useState('production')
  const [deploying, setDeploying] = useState(false)
  const [deployProgress, setDeployProgress] = useState(0)
  const [showHistory, setShowHistory] = useState(false)
  const [deployHistory, setDeployHistory] = useState<DeployHistoryEntry[]>([])
  const { toast } = useToast()
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Load history from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('infra-deploy-history')
      if (saved) {
        setDeployHistory(JSON.parse(saved))
      }
    } catch { /* empty */ }
  }, [])

  const saveHistory = useCallback((entries: DeployHistoryEntry[]) => {
    const trimmed = entries.slice(0, 10)
    setDeployHistory(trimmed)
    localStorage.setItem('infra-deploy-history', JSON.stringify(trimmed))
  }, [])

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    if (open) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [open])

  // Close on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) {
        setOpen(false)
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [open])

  const handleDeploy = useCallback(async () => {
    if (!service) {
      toast({ title: 'Select a service', description: 'Please choose a service to deploy.', variant: 'destructive' })
      return
    }
    if (!version.trim()) {
      toast({ title: 'Enter a version', description: 'Please enter a version tag (e.g. v1.0.0).', variant: 'destructive' })
      return
    }

    setDeploying(true)
    setDeployProgress(0)
    setShowHistory(false)

    // Simulate progress stages
    const stages = [
      { progress: 15, delay: 400 },
      { progress: 35, delay: 800 },
      { progress: 55, delay: 600 },
      { progress: 75, delay: 700 },
      { progress: 90, delay: 500 },
    ]

    let currentStage = 0
    const progressTimer = setInterval(() => {
      if (currentStage < stages.length) {
        setDeployProgress(stages[currentStage].progress)
        currentStage++
      } else {
        clearInterval(progressTimer)
      }
    }, stages.reduce((sum, s) => sum + s.delay, 0))

    try {
      const res = await fetch('/api/deployments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service,
          version: version.startsWith('v') ? version : `v${version}`,
          environment,
          deployedBy: 'Quick Deploy',
        }),
      })

      if (!res.ok) throw new Error('Deploy failed')

      clearInterval(progressTimer)
      setDeployProgress(100)

      const envLabel = ENVIRONMENTS.find(e => e.value === environment)?.label || environment

      toast({
        title: 'Deployment triggered!',
        description: `${service} ${version} is deploying to ${envLabel}.`,
      })

      // Add to history
      const newEntry: DeployHistoryEntry = {
        id: `h-${Date.now()}`,
        service,
        version: version.startsWith('v') ? version : `v${version}`,
        environment,
        status: 'success',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }
      saveHistory([newEntry, ...deployHistory])

      setTimeout(() => {
        setOpen(false)
        setVersion('')
        setService('')
        setEnvironment('production')
        setDeployProgress(0)
        setDeploying(false)
      }, 600)
    } catch {
      clearInterval(progressTimer)
      setDeployProgress(0)

      const newEntry: DeployHistoryEntry = {
        id: `h-${Date.now()}`,
        service,
        version: version.startsWith('v') ? version : `v${version}`,
        environment,
        status: 'failed',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }
      saveHistory([newEntry, ...deployHistory])

      toast({
        title: 'Deployment failed',
        description: `Failed to deploy ${service}. Please try again.`,
        variant: 'destructive',
      })
      setDeploying(false)
    }
  }, [service, version, environment, toast, deployHistory, saveHistory])

  const currentEnv = ENVIRONMENTS.find(e => e.value === environment)

  return (
    <div className="relative" ref={dropdownRef}>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setOpen(!open)}
        className="hidden sm:flex h-8 px-2.5 text-xs text-muted-foreground gap-1.5"
      >
        <Rocket className="h-3.5 w-3.5" />
        <span>Deploy</span>
        <motion.div
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.15 }}
        >
          <ChevronUp className="h-3 w-3" />
        </motion.div>
      </Button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-full mt-1.5 w-[320px] rounded-lg border border-border/60 bg-card p-4 shadow-lg shadow-black/10 dark:shadow-black/30 z-50"
          >
            <div className="flex items-center gap-2 mb-3">
              <div className="flex h-6 w-6 items-center justify-center rounded-md bg-primary/10 border border-primary/20">
                <Rocket className="h-3.5 w-3.5 text-primary" />
              </div>
              <div className="flex-1">
                <p className="text-xs font-semibold">Quick Deploy</p>
                <p className="text-[10px] text-muted-foreground">Deploy a service</p>
              </div>
              {/* History toggle */}
              <Button
                variant="ghost"
                size="sm"
                className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
                onClick={() => setShowHistory(!showHistory)}
                title="Deployment history"
              >
                <History className="h-3.5 w-3.5" />
              </Button>
            </div>

            <AnimatePresence mode="wait">
              {showHistory ? (
                <motion.div
                  key="history"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <div className="mb-3 pb-3 border-b border-border/50">
                    <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">Recent Deployments</p>
                    {deployHistory.length === 0 ? (
                      <p className="text-[10px] text-muted-foreground">No deployments yet</p>
                    ) : (
                      <div className="space-y-1.5 max-h-[140px] overflow-y-auto custom-scrollbar">
                        {deployHistory.map((entry) => (
                          <div
                            key={entry.id}
                            className="flex items-center gap-2 rounded-md bg-muted/30 px-2.5 py-1.5 text-[10px]"
                          >
                            <div className="flex h-4 w-4 items-center justify-center shrink-0">
                              {entry.status === 'success' ? (
                                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                              ) : (
                                <XCircle className="h-3.5 w-3.5 text-red-500" />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <span className="font-mono font-medium truncate block">{entry.service}</span>
                            </div>
                            <Badge variant="outline" className={`text-[8px] px-1 py-0 ${ENVIRONMENTS.find(e => e.value === entry.environment)?.color || ''}`}>
                              {ENVIRONMENTS.find(e => e.value === entry.environment)?.label || entry.environment}
                            </Badge>
                            <span className="text-[9px] text-muted-foreground font-mono">{entry.version}</span>
                            <span className="text-[9px] text-muted-foreground">{entry.timestamp}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <div className="space-y-3">
                    {/* Environment Selection */}
                    <div className="space-y-1.5">
                      <Label className="text-[10px] font-medium text-muted-foreground">Environment</Label>
                      <Select value={environment} onValueChange={setEnvironment} disabled={deploying}>
                        <SelectTrigger className="h-8 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {ENVIRONMENTS.map((env) => (
                            <SelectItem key={env.value} value={env.value} className="text-xs">
                              <span className="flex items-center gap-2">
                                <div className={`h-2 w-2 rounded-full ${env.value === 'production' ? 'bg-red-500' : env.value === 'staging' ? 'bg-amber-500' : 'bg-sky-500'}`} />
                                {env.label}
                              </span>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Service */}
                    <div className="space-y-1.5">
                      <Label className="text-[10px] font-medium text-muted-foreground">Service</Label>
                      <Select value={service} onValueChange={setService} disabled={deploying}>
                        <SelectTrigger className="h-8 text-xs">
                          <SelectValue placeholder="Select service..." />
                        </SelectTrigger>
                        <SelectContent>
                          {SERVICES.map((s) => (
                            <SelectItem key={s} value={s} className="text-xs">
                              {s}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Version */}
                    <div className="space-y-1.5">
                      <Label className="text-[10px] font-medium text-muted-foreground">Version</Label>
                      <Input
                        value={version}
                        onChange={(e) => setVersion(e.target.value)}
                        placeholder="e.g. v2.0.0"
                        className="h-8 text-xs font-mono"
                        disabled={deploying}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleDeploy()
                        }}
                      />
                    </div>

                    {/* Progress bar */}
                    {deploying && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="space-y-1.5"
                      >
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="text-muted-foreground">Deploying to {currentEnv?.label}</span>
                          <span className="font-mono font-medium">{deployProgress}%</span>
                        </div>
                        <div className="h-2 rounded-full bg-muted/50 overflow-hidden">
                          <motion.div
                            className="h-full bg-gradient-to-r from-primary to-emerald-500 rounded-full"
                            initial={{ width: '0%' }}
                            animate={{ width: `${deployProgress}%` }}
                            transition={{ duration: 0.3 }}
                          />
                        </div>
                        <div className="flex items-center gap-1 text-[9px] text-muted-foreground">
                          <Loader2 className="h-3 w-3 animate-spin" />
                          <span>Building and deploying...</span>
                        </div>
                      </motion.div>
                    )}

                    {/* Deploy Button */}
                    <Button
                      onClick={handleDeploy}
                      disabled={deploying || !service || !version.trim()}
                      className="w-full h-8 text-xs gap-1.5"
                      size="sm"
                    >
                      {deploying ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          Deploying...
                        </>
                      ) : (
                        <>
                          <Rocket className="h-3.5 w-3.5" />
                          Deploy to {currentEnv?.label || 'Production'}
                        </>
                      )}
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
