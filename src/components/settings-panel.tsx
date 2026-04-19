'use client'

import { useEffect, useCallback, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTheme } from 'next-themes'
import {
  X,
  Sun,
  Moon,
  Monitor,
  RotateCcw,
  Clock,
  Bell,
  LayoutGrid,
  Info,
  Sparkles,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useAppStore } from '@/lib/store'
import { useToast } from '@/hooks/use-toast'

// localStorage helpers
function getLs(key: string, fallback: string): string {
  if (typeof window === 'undefined') return fallback
  return localStorage.getItem(key) ?? fallback
}
function setLs(key: string, value: string): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(key, value)
}
function getLsBool(key: string, fallback: boolean): boolean {
  const v = getLs(key, String(fallback))
  return v === 'true'
}

// ─── Section wrapper ────────────────────────────────────────────────
function Section({
  title,
  icon: Icon,
  children,
}: {
  title: string
  icon: React.ElementType
  children: React.ReactNode
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Icon className="h-3.5 w-3.5 text-primary" />
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          {title}
        </h3>
      </div>
      <div className="space-y-3 pl-0">{children}</div>
    </div>
  )
}

// ─── Theme selector buttons ─────────────────────────────────────────
function ThemeSelector({
  current,
  onSelect,
}: {
  current: string
  onSelect: (v: string) => void
}) {
  const themes = [
    { value: 'light', label: 'Light', icon: Sun },
    { value: 'dark', label: 'Dark', icon: Moon },
    { value: 'system', label: 'System', icon: Monitor },
  ]
  return (
    <div className="flex gap-2">
      {themes.map(({ value, label, icon: Icon }) => (
        <button
          key={value}
          onClick={() => onSelect(value)}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-all ${
            current === value
              ? 'border-primary bg-primary/10 text-primary shadow-sm'
              : 'border-border/60 text-muted-foreground hover:border-border hover:bg-muted/40 hover:text-foreground'
          }`}
        >
          <Icon className="h-3.5 w-3.5" />
          {label}
        </button>
      ))}
    </div>
  )
}

// ─── Visual theme preview card ───────────────────────────────────────
function ThemePreviewCard({
  theme,
  current,
  onSelect,
}: {
  theme: 'light' | 'dark' | 'system'
  current: string
  onSelect: (v: string) => void
}) {
  const isSelected = current === theme
  const isDark = theme === 'dark'
  const bg = isDark ? 'bg-gray-900' : 'bg-white'
  const cardBg = isDark ? 'bg-gray-800' : 'bg-gray-50'
  const cardBorder = isDark ? 'border-gray-700' : 'border-gray-200'
  const textSecondary = isDark ? 'text-gray-400' : 'text-gray-500'
  const accentBg = 'bg-emerald-500'

  return (
    <button
      onClick={() => onSelect(theme)}
      className={`relative rounded-xl border-2 p-3 transition-all duration-200 cursor-pointer text-left ${
        isSelected
          ? 'border-primary shadow-md shadow-primary/10 bg-primary/5'
          : 'border-border/40 hover:border-border/80 bg-muted/20 hover:bg-muted/30'
      }`}
    >
      {/* Selected indicator */}
      {isSelected && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute -top-1.5 -right-1.5 h-4 w-4 rounded-full bg-primary flex items-center justify-center"
        >
          <svg width="8" height="8" viewBox="0 0 8 8" fill="none" className="text-primary-foreground">
            <path d="M2 4L3.5 5.5L6 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </motion.div>
      )}

      {/* Mini dashboard mockup */}
      <div className={`${bg} rounded-lg p-2.5 border ${isDark ? 'border-gray-700/50' : 'border-gray-200'} space-y-2`}>
        {/* Header bar */}
        <div className="flex items-center gap-1.5">
          <div className={`h-2 w-2 rounded-sm ${accentBg}`} />
          <div className={`h-1.5 w-12 rounded ${isDark ? 'bg-gray-600' : 'bg-gray-300'}`} />
          <div className="ml-auto flex gap-0.5">
            <div className={`h-2 w-2 rounded ${isDark ? 'bg-gray-600' : 'bg-gray-200'}`} />
            <div className={`h-2 w-2 rounded ${isDark ? 'bg-gray-600' : 'bg-gray-200'}`} />
            <div className={`h-2 w-2 rounded ${isDark ? 'bg-gray-600' : 'bg-gray-200'}`} />
          </div>
        </div>

        {/* KPI cards row */}
        <div className="flex gap-1">
          {[1, 2, 3].map((k) => (
            <div key={k} className={`flex-1 rounded-md p-1.5 ${cardBg} border ${cardBorder}`}>
              <div className={`h-1 w-6 rounded ${isDark ? 'bg-gray-600' : 'bg-gray-300'} mb-1`} />
              <div className={`h-2 w-8 rounded ${accentBg}`} />
            </div>
          ))}
        </div>

        {/* Chart area */}
        <div className={`rounded-md p-1.5 ${cardBg} border ${cardBorder}`}>
          <div className="flex items-end gap-px h-6">
            {[40, 60, 35, 80, 55, 70, 45, 65, 50, 75, 30, 90].map((h, i) => (
              <div
                key={i}
                className={`flex-1 rounded-t ${accentBg}`}
                style={{ height: `${h}%`, opacity: 0.4 + (h / 100) * 0.6 }}
              />
            ))}
          </div>
        </div>

        {/* List items */}
        <div className="space-y-1">
          {[1, 2].map((item) => (
            <div key={item} className={`flex items-center gap-1.5 rounded p-1 ${cardBg} border ${cardBorder}`}>
              <div className={`h-1.5 w-1.5 rounded-full ${item === 1 ? accentBg : (isDark ? 'bg-amber-500' : 'bg-amber-400')}`} />
              <div className={`h-1 w-14 rounded ${isDark ? 'bg-gray-600' : 'bg-gray-300'}`} />
              <div className={`h-1 w-4 rounded ml-auto ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`} />
            </div>
          ))}
        </div>
      </div>

      {/* Label */}
      <div className="mt-2 text-center">
        <span className={`text-[10px] font-semibold capitalize ${isSelected ? 'text-primary' : textSecondary}`}>
          {theme}
        </span>
      </div>
    </button>
  )
}

// ─── Visual Theme Preview Section ─────────────────────────────────────
function ThemePreviewSection({
  current,
  onSelect,
}: {
  current: string
  onSelect: (v: string) => void
}) {
  return (
    <div className="space-y-3">
      <Label className="text-xs font-medium text-foreground">Theme Preview</Label>
      <p className="text-[10px] text-muted-foreground mb-2">
        Click a preview to apply the theme
      </p>
      <div className="grid grid-cols-3 gap-2">
        <ThemePreviewCard theme="light" current={current} onSelect={onSelect} />
        <ThemePreviewCard theme="dark" current={current} onSelect={onSelect} />
        <ThemePreviewCard theme="system" current={current} onSelect={onSelect} />
      </div>
    </div>
  )
}

// ─── Toggle row (Switch + Label) ────────────────────────────────────
function ToggleRow({
  id,
  label,
  description,
  checked,
  onCheckedChange,
}: {
  id: string
  label: string
  description?: string
  checked: boolean
  onCheckedChange: (v: boolean) => void
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <Label htmlFor={id} className="text-xs font-medium text-foreground cursor-pointer">
          {label}
        </Label>
        {description && (
          <p className="text-[10px] text-muted-foreground mt-0.5">{description}</p>
        )}
      </div>
      <Switch id={id} checked={checked} onCheckedChange={onCheckedChange} />
    </div>
  )
}

// ─── Main SettingsPanel component ───────────────────────────────────
export function SettingsPanel() {
  const { dashboardSettingsOpen, setDashboardSettingsOpen } = useAppStore()
  const { setTheme, theme } = useTheme()
  const { toast } = useToast()

  // ── State ───────────────────────────────────────────────────────
  const [compactMode, setCompactMode] = useState(false)
  const [refreshInterval, setRefreshInterval] = useState('30')
  const [notifToast, setNotifToast] = useState(true)
  const [defaultPage, setDefaultPage] = useState('dashboard')
  const [cardDensity, setCardDensity] = useState('comfortable')
  const [lastRefreshed, setLastRefreshed] = useState('Never')
  const [mounted, setMounted] = useState(false)

  // ── Load from localStorage on mount ─────────────────────────────
  useEffect(() => {
    setCompactMode(getLsBool('infra-compact-mode', false))
    setRefreshInterval(getLs('infra-refresh-interval', '30'))
    setNotifToast(getLsBool('infra-notif-toast', true))
    setDefaultPage(getLs('infra-default-page', 'dashboard'))
    setCardDensity(getLs('infra-card-density', 'comfortable'))
    setMounted(true)
  }, [])

  // ── Persist + toast helpers ─────────────────────────────────────
  const updateCompact = useCallback(
    (v: boolean) => {
      setCompactMode(v)
      setLs('infra-compact-mode', String(v))
    },
    [],
  )

  const updateRefresh = useCallback(
    (v: string) => {
      setRefreshInterval(v)
      setLs('infra-refresh-interval', v)
      toast({
        title: 'Refresh interval updated',
        description: v === 'off' ? 'Auto-refresh disabled' : `Auto-refresh set to ${v}s`,
      })
    },
    [toast],
  )


  const updateNotifToast = useCallback(
    (v: boolean) => {
      setNotifToast(v)
      setLs('infra-notif-toast', String(v))
    },
    [],
  )

  const updateDefaultPage = useCallback(
    (v: string) => {
      setDefaultPage(v)
      setLs('infra-default-page', v)
    },
    [],
  )

  const updateCardDensity = useCallback(
    (v: string) => {
      setCardDensity(v)
      setLs('infra-card-density', v)
    },
    [],
  )

  // ── Close handler ───────────────────────────────────────────────
  const handleClose = useCallback(() => {
    setDashboardSettingsOpen(false)
  }, [setDashboardSettingsOpen])

  // ── Escape key listener ─────────────────────────────────────────
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && dashboardSettingsOpen) {
        e.preventDefault()
        setDashboardSettingsOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [dashboardSettingsOpen, setDashboardSettingsOpen])

  // ── Body scroll lock ────────────────────────────────────────────
  useEffect(() => {
    if (dashboardSettingsOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [dashboardSettingsOpen])

  // ── Track last refreshed time when refresh counter changes ──────
  useEffect(() => {
    setLastRefreshed(new Date().toLocaleTimeString())
  }, [useAppStore.getState().refreshCounter])

  // ── Reset all settings ──────────────────────────────────────────
  const handleReset = useCallback(() => {
    const keysToRemove: string[] = []
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key?.startsWith('infra-')) {
        keysToRemove.push(key)
      }
    }
    keysToRemove.forEach((key) => localStorage.removeItem(key))

    setCompactMode(false)
    setRefreshInterval('30')
    setNotifToast(true)
    setDefaultPage('dashboard')
    setCardDensity('comfortable')

    toast({ title: 'Settings reset', description: 'All preferences restored to defaults.' })
  }, [toast])

  // ── Render ──────────────────────────────────────────────────────
  return (
    <AnimatePresence>
      {dashboardSettingsOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px]"
            onClick={handleClose}
            aria-hidden="true"
          />

          {/* Slide-in panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-[380px] max-w-[calc(100vw-1rem)] glass-card border-l border-border/40 shadow-2xl shadow-black/20 dark:shadow-black/40 flex flex-col"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Settings"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 pt-5 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 border border-primary/20">
                  <Sparkles className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-foreground">Settings</h2>
                  <p className="text-[10px] text-muted-foreground">Preferences & configuration</p>
                </div>
              </div>
              <button
                onClick={handleClose}
                className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors"
                aria-label="Close settings"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <Separator className="mx-5" />

            {/* Scrollable content */}
            <ScrollArea className="flex-1">
              {mounted && (
                <div className="px-5 py-4 space-y-6">
                  {/* ── Section 1: Display ─────────────────────────── */}
                  <Section title="Display" icon={Sun}>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-foreground">Theme</Label>
                      <p className="text-[10px] text-muted-foreground mb-2">
                        Choose your preferred color scheme
                      </p>
                      <ThemePreviewSection current={theme ?? 'system'} onSelect={(v) => {
                        setTheme(v)
                        toast({
                          title: `Theme changed to ${v}`,
                          description: v === 'system' ? 'Following system preference' : `Applied ${v} mode`,
                        })
                      }} />
                    </div>
                    <ToggleRow
                      id="compact-mode"
                      label="Compact mode"
                      description="Reduce spacing and padding across the UI"
                      checked={compactMode}
                      onCheckedChange={updateCompact}
                    />
                  </Section>

                  <Separator />

                  {/* ── Section 2: Data Refresh ────────────────────── */}
                  <Section title="Data Refresh" icon={Clock}>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-foreground">
                        Auto-refresh interval
                      </Label>
                      <p className="text-[10px] text-muted-foreground mb-2">
                        How often dashboard data refreshes automatically
                      </p>
                      <Select value={refreshInterval} onValueChange={updateRefresh}>
                        <SelectTrigger className="w-full h-9 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="10">Every 10 seconds</SelectItem>
                          <SelectItem value="15">Every 15 seconds</SelectItem>
                          <SelectItem value="30">Every 30 seconds</SelectItem>
                          <SelectItem value="60">Every 60 seconds</SelectItem>
                          <SelectItem value="off">Off</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      <span>Last refreshed: {lastRefreshed}</span>
                    </div>
                  </Section>

                  <Separator />

                  {/* ── Section 3: Notifications ────────────────────── */}
                  <Section title="Notifications" icon={Bell}>
                    <ToggleRow
                      id="notif-toast"
                      label="Toast notifications"
                      description="Show popup notifications for actions"
                      checked={notifToast}
                      onCheckedChange={updateNotifToast}
                    />
                  </Section>

                  <Separator />

                  {/* ── Section 4: Layout ──────────────────────────── */}
                  <Section title="Layout" icon={LayoutGrid}>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-foreground">
                        Default page on load
                      </Label>
                      <p className="text-[10px] text-muted-foreground mb-2">
                        Which page to show when the app opens
                      </p>
                      <Select value={defaultPage} onValueChange={updateDefaultPage}>
                        <SelectTrigger className="w-full h-9 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="dashboard">Dashboard</SelectItem>
                          <SelectItem value="services">Services</SelectItem>
                          <SelectItem value="infrastructure">Infrastructure</SelectItem>
                          <SelectItem value="alerts">Alerts</SelectItem>
                          <SelectItem value="deployments">Deployments</SelectItem>
                          <SelectItem value="terraform">Terraform</SelectItem>
                          <SelectItem value="traces">Traces</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-foreground">
                        Card view density
                      </Label>
                      <p className="text-[10px] text-muted-foreground mb-2">
                        Adjust spacing inside cards and lists
                      </p>
                      <Select value={cardDensity} onValueChange={updateCardDensity}>
                        <SelectTrigger className="w-full h-9 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="comfortable">Comfortable</SelectItem>
                          <SelectItem value="compact">Compact</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </Section>

                  <Separator />

                  {/* ── Section 5: About ───────────────────────────── */}
                  <Section title="About" icon={Info}>
                    <div className="rounded-lg border border-border/60 bg-muted/30 p-4 space-y-3">
                      <div className="flex items-center gap-3">
                        <img
                          src="/logo.png"
                          alt="Cloud Infrastructure Dashboard"
                          className="h-9 w-9 rounded-lg"
                        />
                        <div>
                          <p className="text-xs font-semibold text-foreground">
                            Cloud Infrastructure Dashboard
                          </p>
                          <p className="text-[10px] text-muted-foreground">Version 2.0.0</p>
                        </div>
                      </div>
                      <Separator />
                      <div className="space-y-1.5">
                        <p className="text-[11px] text-foreground font-medium">
                          Made by Ansh
                        </p>
                        <p className="text-[10px] text-muted-foreground">
                          Next.js 16 · Prisma · Recharts · Tailwind CSS
                        </p>
                      </div>
                    </div>
                  </Section>
                </div>
              )}
            </ScrollArea>

            {/* Footer */}
            <div className="border-t border-border/40 px-5 py-3">
              <Button
                variant="ghost"
                size="sm"
                className="w-full h-8 text-xs text-muted-foreground hover:text-destructive gap-2"
                onClick={handleReset}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset to Defaults
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
