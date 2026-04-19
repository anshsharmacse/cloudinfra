'use client'

import { useCallback, useEffect } from 'react'
import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandSeparator,
  CommandShortcut,
} from '@/components/ui/command'
import { useAppStore, type ViewType } from '@/lib/store'
import { useTheme } from 'next-themes'
import {
  LayoutDashboard,
  Server,
  Cloud,
  AlertTriangle,
  Rocket,
  RefreshCw,
  Moon,
  Sun,
  Download,
} from 'lucide-react'

const navigationItems: Array<{
  view: ViewType
  label: string
  icon: React.ElementType
  shortcut?: string
}> = [
  { view: 'dashboard', label: 'Go to Dashboard', icon: LayoutDashboard, shortcut: '⌘1' },
  { view: 'services', label: 'Go to Services', icon: Server, shortcut: '⌘2' },
  { view: 'infrastructure', label: 'Go to Infrastructure', icon: Cloud, shortcut: '⌘3' },
  { view: 'alerts', label: 'Go to Alerts', icon: AlertTriangle, shortcut: '⌘4' },
  { view: 'deployments', label: 'Go to Deployments', icon: Rocket, shortcut: '⌘5' },
]

export function CommandPalette() {
  const { commandPaletteOpen, setCommandPaletteOpen, setCurrentView, incrementRefreshCounter } = useAppStore()
  const { setTheme, resolvedTheme } = useTheme()

  const handleNavigate = useCallback(
    (view: ViewType) => {
      setCurrentView(view)
      setCommandPaletteOpen(false)
    },
    [setCurrentView, setCommandPaletteOpen]
  )

  const handleRefresh = useCallback(() => {
    incrementRefreshCounter()
    setCommandPaletteOpen(false)
  }, [incrementRefreshCounter, setCommandPaletteOpen])

  const handleToggleTheme = useCallback(() => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
    setCommandPaletteOpen(false)
  }, [resolvedTheme, setTheme, setCommandPaletteOpen])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setCommandPaletteOpen(!commandPaletteOpen)
      }
      if (e.key === 'Escape' && commandPaletteOpen) {
        setCommandPaletteOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [commandPaletteOpen, setCommandPaletteOpen])

  return (
    <CommandDialog open={commandPaletteOpen} onOpenChange={setCommandPaletteOpen} className="command-palette-overlay">
      <CommandInput placeholder="Search Cloud Infrastructure..." className="command-palette-input" />
      <CommandList>
        <CommandEmpty className="command-palette-empty">
          <div className="flex flex-col items-center gap-2 py-4">
            <div className="h-8 w-8 rounded-full bg-muted/50 flex items-center justify-center">
              <AlertTriangle className="h-4 w-4 text-muted-foreground/40" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground/70">No results found</p>
              <p className="text-xs text-muted-foreground/40 mt-0.5">Try a different search term</p>
            </div>
          </div>
        </CommandEmpty>
        <CommandGroup heading="Navigation" className="command-palette-group">
          {navigationItems.map((item, index) => (
            <CommandItem
              key={item.view}
              onSelect={() => handleNavigate(item.view)}
              className="command-palette-item"
              style={{ animationDelay: `${index * 30}ms` }}
            >
              <div className="flex items-center justify-center h-6 w-6 rounded-md bg-muted/50 mr-1">
                <item.icon className="h-3.5 w-3.5 text-muted-foreground" />
              </div>
              <span className="font-medium text-[13px]">{item.label}</span>
              {item.shortcut && <CommandShortcut className="text-[10px] font-mono bg-muted/60 px-1.5 py-0.5 rounded border border-border/40">{item.shortcut}</CommandShortcut>}
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Actions" className="command-palette-group">
          <CommandItem onSelect={handleRefresh} className="command-palette-item">
            <div className="flex items-center justify-center h-6 w-6 rounded-md bg-muted/50 mr-1">
              <RefreshCw className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
            <span className="font-medium text-[13px]">Refresh All Data</span>
            <CommandShortcut className="text-[10px] font-mono bg-muted/60 px-1.5 py-0.5 rounded border border-border/40">⌘R</CommandShortcut>
          </CommandItem>
          <CommandItem
            onSelect={() => {
              handleNavigate('alerts')
              setCommandPaletteOpen(false)
            }}
            className="command-palette-item"
          >
            <div className="flex items-center justify-center h-6 w-6 rounded-md bg-red-500/10 mr-1">
              <AlertTriangle className="h-3.5 w-3.5 text-red-500" />
            </div>
            <span className="font-medium text-[13px]">View Active Alerts</span>
          </CommandItem>
          <CommandItem
            onSelect={() => {
              handleNavigate('services')
              setCommandPaletteOpen(false)
            }}
            className="command-palette-item"
          >
            <div className="flex items-center justify-center h-6 w-6 rounded-md bg-muted/50 mr-1">
              <Server className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
            <span className="font-medium text-[13px]">View Services</span>
          </CommandItem>
          <CommandItem
            onSelect={() => {
              handleNavigate('deployments')
              setCommandPaletteOpen(false)
            }}
            className="command-palette-item"
          >
            <div className="flex items-center justify-center h-6 w-6 rounded-md bg-muted/50 mr-1">
              <Rocket className="h-3.5 w-3.5 text-muted-foreground" />
            </div>
            <span className="font-medium text-[13px]">View Deployments</span>
          </CommandItem>
          <CommandItem
            onSelect={() => {
              const csvContent = 'data:text/csv;charset=utf-8,Service,Status,CPU%,Memory%,Latency(ms),Req/sec,Error Rate%'
              const link = document.createElement('a')
              link.setAttribute('href', csvContent)
              link.setAttribute('download', 'cloudinfra-report.csv')
              link.click()
              setCommandPaletteOpen(false)
            }}
            className="command-palette-item"
          >
            <div className="flex items-center justify-center h-6 w-6 rounded-md bg-sky-500/10 mr-1">
              <Download className="h-3.5 w-3.5 text-sky-500" />
            </div>
            <span className="font-medium text-[13px]">Export Report (CSV)</span>
            <CommandShortcut className="text-[10px] font-mono bg-muted/60 px-1.5 py-0.5 rounded border border-border/40">⌘E</CommandShortcut>
          </CommandItem>
          <CommandItem onSelect={handleToggleTheme} className="command-palette-item">
            <div className="flex items-center justify-center h-6 w-6 rounded-md bg-amber-500/10 mr-1">
              {resolvedTheme === 'dark' ? (
                <Sun className="h-3.5 w-3.5 text-amber-500" />
              ) : (
                <Moon className="h-3.5 w-3.5 text-indigo-500" />
              )}
            </div>
            <span className="font-medium text-[13px]">Toggle Theme</span>
            <CommandShortcut className="text-[10px] font-mono bg-muted/60 px-1.5 py-0.5 rounded border border-border/40">⌘T</CommandShortcut>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  )
}
