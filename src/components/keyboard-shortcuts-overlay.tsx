'use client'

import { useEffect, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Keyboard, Command, ArrowRight, X } from 'lucide-react'
import { useAppStore } from '@/lib/store'

interface ShortcutItem {
  keys: string[]
  description: string
}

interface ShortcutCategory {
  title: string
  icon: React.ElementType
  items: ShortcutItem[]
}

function useIsMac() {
  if (typeof navigator === 'undefined') return false
  return /Mac|iPod|iPhone|iPad/.test(navigator.platform)
}

function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="inline-flex items-center justify-center h-6 min-w-[24px] px-1.5 rounded-md border border-border/60 bg-muted/80 dark:bg-muted/50 font-mono text-[11px] font-medium text-foreground shadow-sm">
      {children}
    </kbd>
  )
}

function ShortcutRow({ shortcut }: { shortcut: ShortcutItem }) {
  return (
    <div className="flex items-center justify-between gap-4 py-1.5">
      <span className="text-xs text-muted-foreground">{shortcut.description}</span>
      <div className="flex items-center gap-1 shrink-0">
        {shortcut.keys.map((key, i) => (
          <span key={i} className="flex items-center gap-1">
            {i > 0 && (
              <span className="text-[10px] text-muted-foreground/40">+</span>
            )}
            <Kbd>{key}</Kbd>
          </span>
        ))}
      </div>
    </div>
  )
}

function CategorySection({ category }: { category: ShortcutCategory }) {
  const Icon = category.icon
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Icon className="h-3.5 w-3.5 text-muted-foreground" />
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          {category.title}
        </h3>
      </div>
      <div className="space-y-0.5">
        {category.items.map((item, i) => (
          <ShortcutRow key={i} shortcut={item} />
        ))}
      </div>
    </div>
  )
}

export function KeyboardShortcutsOverlay() {
  const { shortcutsOpen, setShortcutsOpen } = useAppStore()
  const isMac = useIsMac()
  const mod = useMemo(() => (isMac ? '\u2318' : 'Ctrl'), [isMac])

  const categories: ShortcutCategory[] = useMemo(() => [
    {
      title: 'Navigation',
      icon: ArrowRight,
      items: [
        { keys: ['1'], description: 'Go to Dashboard' },
        { keys: ['2'], description: 'Go to Services' },
        { keys: ['3'], description: 'Go to Infrastructure' },
        { keys: ['4'], description: 'Go to Alerts' },
        { keys: ['5'], description: 'Go to Deployments' },
        { keys: ['6'], description: 'Go to Terraform' },
        { keys: ['7'], description: 'Go to Traces' },
      ],
    },
    {
      title: 'Actions',
      icon: Command,
      items: [
        { keys: [mod, 'K'], description: 'Open Command Palette' },
        { keys: [mod, '/'], description: 'Open Keyboard Shortcuts' },
      ],
    },
    {
      title: 'General',
      icon: Keyboard,
      items: [
        { keys: ['Esc'], description: 'Close dialogs & overlays' },
        { keys: [mod, 'B'], description: 'Toggle sidebar' },
      ],
    },
  ], [mod])

  const handleClose = useCallback(() => {
    setShortcutsOpen(false)
  }, [setShortcutsOpen])

  // Global keyboard listener for ? (Shift+/) and Esc
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Open on ? (which is Shift+/)
      if (e.key === '?' && e.shiftKey) {
        e.preventDefault()
        setShortcutsOpen(!shortcutsOpen)
        return
      }

      // Open on Cmd/Ctrl + /
      if ((e.metaKey || e.ctrlKey) && e.key === '/') {
        e.preventDefault()
        setShortcutsOpen(!shortcutsOpen)
        return
      }

      // Close on Escape
      if (e.key === 'Escape' && shortcutsOpen) {
        e.preventDefault()
        setShortcutsOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [shortcutsOpen, setShortcutsOpen])

  // Prevent body scroll when open
  useEffect(() => {
    if (shortcutsOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [shortcutsOpen])

  return (
    <AnimatePresence>
      {shortcutsOpen && (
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

          {/* Overlay panel */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="glass-card rounded-xl shadow-2xl shadow-black/20 dark:shadow-black/40 w-full max-w-lg pointer-events-auto"
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label="Keyboard shortcuts"
            >
              {/* Header */}
              <div className="flex items-center justify-between px-5 pt-4 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 border border-primary/20">
                    <Keyboard className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-foreground">Keyboard Shortcuts</h2>
                    <p className="text-[10px] text-muted-foreground">Quick navigation and actions</p>
                  </div>
                </div>
                <button
                  onClick={handleClose}
                  className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors"
                  aria-label="Close shortcuts"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Divider */}
              <div className="mx-5 border-t border-border/50" />

              {/* Categories */}
              <div className="px-5 py-4 space-y-5">
                {categories.map((category) => (
                  <CategorySection key={category.title} category={category} />
                ))}
              </div>

              {/* Footer hint */}
              <div className="mx-5 mb-4 px-3 py-2 rounded-lg bg-muted/40 border border-border/30">
                <div className="flex items-center justify-center gap-1.5 text-[10px] text-muted-foreground">
                  <span>Press</span>
                  <Kbd>?</Kbd>
                  <span>or</span>
                  <Kbd>{mod}</Kbd>
                  <span>+</span>
                  <Kbd>/</Kbd>
                  <span>to toggle this panel</span>
                </div>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  )
}
