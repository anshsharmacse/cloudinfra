'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'
import { useAppStore } from '@/lib/store'
import { AppSidebar } from '@/components/app-sidebar'
import { DashboardPage } from '@/components/dashboard/dashboard-page'
import { ServicesPage } from '@/components/dashboard/services-page'
import { InfrastructurePage } from '@/components/dashboard/infrastructure-page'
import { AlertsPage } from '@/components/dashboard/alerts-page'
import { DeploymentsPage } from '@/components/dashboard/deployments-page'
import { TracesPage } from '@/components/dashboard/traces-page'
import { TerraformPage } from '@/components/dashboard/terraform-page'
import { Separator } from '@/components/ui/separator'
import { Button } from '@/components/ui/button'
import { ChevronRight, Clock } from 'lucide-react'
import { useState, useEffect, useRef, useMemo } from 'react'
import { CommandPalette } from '@/components/command-palette'
import { ThemeToggle } from '@/components/theme-toggle'
import { NotificationBell, NotificationPanel } from '@/components/notification-panel'
import { QuickActionsMenu } from '@/components/quick-actions-menu'
import { ServiceDetailModal } from '@/components/service-detail-modal'
import { KeyboardShortcutsOverlay } from '@/components/keyboard-shortcuts-overlay'
import { StatusBar } from '@/components/status-bar'
import { ErrorBoundary } from '@/components/error-boundary'
import { SettingsPanel } from '@/components/settings-panel'
import { QuickDeploy } from '@/components/quick-deploy'
import { Settings } from 'lucide-react'


const pageVariants = {
  initial: { opacity: 0, x: 8 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -8 },
}

const pageComponents: Record<string, React.ComponentType> = {
  dashboard: DashboardPage,
  services: ServicesPage,
  infrastructure: InfrastructurePage,
  alerts: AlertsPage,
  deployments: DeploymentsPage,
  terraform: TerraformPage,
  traces: TracesPage,
}

const pageTitles: Record<string, string> = {
  dashboard: 'Dashboard',
  services: 'Services',
  infrastructure: 'Infrastructure',
  alerts: 'Alerts',
  deployments: 'Deployments',
  terraform: 'Terraform',
  traces: 'Traces',
}

const pageIcons: Record<string, string> = {
  dashboard: '🏠',
  services: '🔧',
  infrastructure: '☁️',
  alerts: '🚨',
  deployments: '🚀',
  terraform: '🏗️',
  traces: '🔗',
}

function formatUtcTime(date: Date): string {
  return date.toUTCString().split(' ').slice(4, 5)[0]
}

function formatUtcDate(date: Date): string {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  return `${days[date.getUTCDay()]}, ${date.getUTCDate()} ${months[date.getUTCMonth()]}`
}

export default function Home() {
  const { currentView, setCommandPaletteOpen, setDashboardSettingsOpen } = useAppStore()
  const PageComponent = pageComponents[currentView]

  const [mounted, setMounted] = useState(false)
  const [utcTime, setUtcTime] = useState('')
  const [utcDate, setUtcDate] = useState('')
  const lastUpdatedRef = useRef(Date.now())
  const [refreshKey, setRefreshKey] = useState(0)
  const [scrollPercent, setScrollPercent] = useState(0)

  const lastUpdatedText = useMemo(() => {
    if (!mounted) return ''
    const diff = Math.floor((Date.now() - lastUpdatedRef.current) / 1000)
    if (diff < 5) return 'just now'
    if (diff < 60) return `${diff}s ago`
    return `${Math.floor(diff / 60)}m ago`
  }, [utcTime, refreshKey, mounted])

  useEffect(() => {
    setMounted(true)
    const updateClock = () => {
      const now = new Date()
      setUtcTime(formatUtcTime(now))
      setUtcDate(formatUtcDate(now))
    }
    updateClock()
    const interval = setInterval(updateClock, 1000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    lastUpdatedRef.current = Date.now()
    setRefreshKey(k => k + 1)
  }, [currentView])

  // Track scroll progress for scroll progress indicator
  useEffect(() => {
    const handleScroll = () => {
      const main = document.querySelector('main')
      if (main) {
        const scrollTop = main.scrollTop
        const scrollHeight = main.scrollHeight - main.clientHeight
        if (scrollHeight > 0) {
          setScrollPercent(Math.min(100, (scrollTop / scrollHeight) * 100))
        }
      }
    }
    const main = document.querySelector('main')
    if (main) {
      main.addEventListener('scroll', handleScroll, { passive: true })
      return () => main.removeEventListener('scroll', handleScroll)
    }
  }, [])

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="flex flex-col">
        <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border/50 px-4 header-gradient-border header-accent-line">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 h-4" />

          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="hidden sm:flex items-center gap-1.5">
            <div className="flex items-center gap-1.5 bg-muted/40 border border-border/30 rounded-full px-3 py-1">
              <span className="text-[11px] text-muted-foreground">Cloud</span>
              <ChevronRight className="h-2.5 w-2.5 text-muted-foreground/40" />
              <span className="text-[11px] text-muted-foreground">Infrastructure</span>
              <ChevronRight className="h-2.5 w-2.5 text-muted-foreground/40" />
              <span className="text-[11px] font-medium text-foreground flex items-center gap-1">
                <span className="hidden md:inline">{pageIcons[currentView]}&nbsp;</span>
                {pageTitles[currentView]}
              </span>
            </div>
          </nav>

          {/* Page title for mobile */}
          <div className="sm:hidden flex items-center gap-2">
            <h2 className="text-sm font-medium">{pageTitles[currentView]}</h2>
          </div>

          <div className="ml-auto flex items-center gap-1.5">
            {/* Real-time UTC Clock - only render after mount to avoid hydration mismatch */}
            {mounted && (
              <div className="hidden md:flex items-center gap-1.5 text-[10px] text-muted-foreground bg-muted/50 px-2.5 py-1 rounded-md">
                <Clock className="h-3 w-3 text-emerald-500" />
                <span className="font-mono">{utcTime}</span>
                <span className="text-muted-foreground/50">UTC</span>
                <span className="text-muted-foreground/40 mx-0.5">|</span>
                <span>{utcDate}</span>
              </div>
            )}

            {/* Last Updated */}
            {mounted && (
            <div className="hidden sm:flex items-center gap-1.5 text-[10px] text-muted-foreground bg-muted/50 px-2.5 py-1 rounded-md">
              <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span key={refreshKey} className="updated-text-flash">Updated: {lastUpdatedText}</span>
            </div>
            )}

            {/* Command Palette Trigger */}
            <Button
              variant="ghost"
              size="sm"
              className="hidden lg:flex h-8 px-2.5 text-xs text-muted-foreground gap-1.5"
              onClick={() => setCommandPaletteOpen(true)}
            >
              <img src="/logo.png" alt="Search" className="h-3.5 w-3.5 rounded" />
              <span className="text-muted-foreground/70">Search Cloud Infra...</span>
              <kbd className="pointer-events-none ml-1 inline-flex h-5 select-none items-center gap-0.5 rounded border border-border/50 bg-muted/80 px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
                ⌘K
              </kbd>
            </Button>

            {/* Quick Actions */}
            <QuickActionsMenu />

            {/* Quick Deploy */}
            <QuickDeploy />

            {/* Settings */}
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0"
              onClick={() => setDashboardSettingsOpen(true)}
              aria-label="Open settings"
            >
              <Settings className="h-4 w-4 text-muted-foreground" />
            </Button>

            {/* Theme Toggle */}
            <ThemeToggle />

            {/* Notification Bell */}
            <NotificationBell />
          </div>
        </header>
        <main className="flex-1 overflow-auto">
          {/* Scroll Progress Indicator */}
          <div
            className="scroll-progress"
            style={{ '--scroll-progress': `${scrollPercent}%` } as React.CSSProperties}
          />
          <div className="p-4 md:p-6 max-w-[1600px] mx-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentView}
                variants={pageVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: 0.2 }}
              >
                <ErrorBoundary key={currentView}>
                  <PageComponent />
                </ErrorBoundary>
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
        {/* Status Bar */}
        <StatusBar />
      </SidebarInset>

      {/* Global overlays */}
      <CommandPalette />
      <NotificationPanel />
      <ServiceDetailModal />
      <KeyboardShortcutsOverlay />
      <SettingsPanel />
    </SidebarProvider>
  )
}
