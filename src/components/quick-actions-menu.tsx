'use client'

import { RefreshCw, Download, Trash2, FileText, ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useAppStore } from '@/lib/store'
import { useToast } from '@/hooks/use-toast'
import { useCallback } from 'react'

const actions = [
  { icon: RefreshCw, color: 'text-emerald-500', bgHover: 'group-hover:bg-emerald-500/10', label: 'Refresh All Data', handler: 'refresh' as const },
  { icon: Download, color: 'text-sky-500', bgHover: 'group-hover:bg-sky-500/10', label: 'Export Report', handler: 'export' as const },
  { icon: Trash2, color: 'text-amber-500', bgHover: 'group-hover:bg-amber-500/10', label: 'Clear Cache', handler: 'cache' as const },
  { icon: FileText, color: 'text-teal-500', bgHover: 'group-hover:bg-teal-500/10', label: 'View Logs', handler: 'logs' as const },
] as const

export function QuickActionsMenu() {
  const { incrementRefreshCounter, setCurrentView } = useAppStore()
  const { toast } = useToast()

  const handleRefreshAll = useCallback(() => {
    incrementRefreshCounter()
    toast({ title: 'Refreshing...', description: 'All dashboard data is being refreshed.' })
  }, [incrementRefreshCounter, toast])

  const handleExportReport = useCallback(() => {
    const headers = ['Type', 'Name', 'Status', 'Region', 'Details']
    const rows = [
      ['Service', 'api-gateway', 'healthy', 'us-east-1', 'v2.14.3 | CPU: 42%'],
      ['Service', 'auth-service', 'healthy', 'us-east-1', 'v3.5.0 | CPU: 35%'],
      ['Service', 'user-service', 'degraded', 'us-east-1', 'v4.1.2 | CPU: 78%'],
      ['Resource', 'db-primary', 'running', 'us-east-1a', 'RDS db.r5.2xlarge'],
      ['Alert', 'API Gateway High Latency', 'firing', '-', 'P99 > 2000ms'],
    ]
    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.setAttribute('href', url)
    link.setAttribute('download', `cloudinfra-report-${new Date().toISOString().slice(0, 10)}.csv`)
    link.click()
    URL.revokeObjectURL(url)
    toast({ title: 'Report Exported', description: 'Dashboard report CSV has been downloaded.' })
  }, [toast])

  const handleClearCache = useCallback(() => {
    toast({ title: 'Cache Cleared', description: 'Local cache has been cleared successfully.' })
  }, [toast])

  const handleViewLogs = useCallback(() => {
    setCurrentView('services')
    toast({ title: 'Navigate to Services', description: 'Switch to Services tab and click Logs to view logs.' })
  }, [setCurrentView, toast])

  const handleAction = useCallback((handler: typeof actions[number]['handler']) => {
    switch (handler) {
      case 'refresh': handleRefreshAll(); break
      case 'export': handleExportReport(); break
      case 'cache': handleClearCache(); break
      case 'logs': handleViewLogs(); break
    }
  }, [handleRefreshAll, handleExportReport, handleClearCache, handleViewLogs])

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="hidden sm:flex h-8 px-2.5 text-xs text-muted-foreground gap-1.5 hover:text-foreground hover:bg-muted/80 transition-all duration-200 click-scale"
        >
          <ChevronDown className="h-3.5 w-3.5 transition-transform duration-200 [[data-state=open]>&]:rotate-180" />
          <span>Actions</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56 animate-in fade-in-0 zoom-in-95 slide-in-from-top-2 duration-200 p-1.5">
        <DropdownMenuLabel className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/70 px-2 py-1.5">
          Quick Actions
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="my-1" />
        {actions.map((action, index) => (
          <DropdownMenuItem
            key={action.handler}
            onClick={() => handleAction(action.handler)}
            className="group relative flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm cursor-pointer transition-all duration-200 
              hover:bg-muted/60 focus:bg-muted/60 data-[highlighted]:bg-muted/60
              [&>svg]:transition-all [&>svg]:duration-200"
            style={{ animationDelay: `${index * 40}ms` }}
          >
            {/* Colored icon container */}
            <div className={`flex items-center justify-center h-7 w-7 rounded-md transition-all duration-200 ${action.bgHover} bg-muted/50`}>
              <action.icon className={`h-3.5 w-3.5 ${action.color}`} />
            </div>
            <span className="text-[13px] font-medium">{action.label}</span>
            {/* Hover slide-in accent bar */}
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-0 rounded-r-full bg-primary/60 scale-y-0 group-hover:scale-y-100 transition-transform duration-200 origin-center" />
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
