'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search,
  Server,
  Cloud,
  AlertTriangle,
  Rocket,
  X,
  Loader2,
  Filter,
} from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useAppStore } from '@/lib/store'

type FilterType = 'all' | 'services' | 'resources' | 'alerts' | 'deployments'

interface SearchResult {
  id: string
  type: 'service' | 'resource' | 'alert' | 'deployment'
  title: string
  subtitle: string
  status?: string
  view: 'services' | 'infrastructure' | 'alerts' | 'deployments'
}

const filterOptions: { value: FilterType; label: string; icon: React.ElementType }[] = [
  { value: 'all', label: 'All', icon: Search },
  { value: 'services', label: 'Services', icon: Server },
  { value: 'resources', label: 'Resources', icon: Cloud },
  { value: 'alerts', label: 'Alerts', icon: AlertTriangle },
  { value: 'deployments', label: 'Deploys', icon: Rocket },
]

function getTypeBadgeStyle(type: string): string {
  switch (type) {
    case 'service': return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
    case 'resource': return 'bg-sky-500/10 text-sky-500 border-sky-500/20'
    case 'alert': return 'bg-amber-500/10 text-amber-500 border-amber-500/20'
    case 'deployment': return 'bg-violet-500/10 text-violet-500 border-violet-500/20'
    default: return 'bg-muted text-muted-foreground'
  }
}

function getStatusDot(status: string): string {
  switch (status) {
    case 'healthy': case 'running': case 'success': return 'bg-emerald-500'
    case 'degraded': case 'provisioning': case 'in_progress': case 'warning': case 'acknowledged': return 'bg-amber-500'
    case 'down': case 'stopped': case 'failed': case 'critical': case 'firing': return 'bg-red-500'
    case 'resolved': case 'rolled_back': return 'bg-slate-400'
    default: return 'bg-slate-500'
  }
}

export function GlobalSearch() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [activeFilter, setActiveFilter] = useState<FilterType>('all')
  const { setCurrentView } = useAppStore()
  const inputRef = useRef<HTMLInputElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const debounceRef = useRef<NodeJS.Timeout | null>(null)

  const handleSearch = useCallback(async (searchQuery: string, filter: FilterType) => {
    if (searchQuery.trim().length < 2) {
      setResults([])
      setLoading(false)
      return
    }

    setLoading(true)
    try {
      const allResults: SearchResult[] = []

      const fetches: Promise<void>[] = []

      if (filter === 'all' || filter === 'services') {
        fetches.push(
          fetch(`/api/services?search=${encodeURIComponent(searchQuery)}`)
            .then(r => r.ok ? r.json() : [])
            .then((items: Array<{ id: string; name: string; status: string; region: string; team?: string }>) => {
              items.forEach(item => {
                allResults.push({
                  id: item.id,
                  type: 'service',
                  title: item.name,
                  subtitle: `${item.status} · ${item.region}${item.team ? ` · ${item.team}` : ''}`,
                  status: item.status,
                  view: 'services',
                })
              })
            })
            .catch(() => {})
        )
      }

      if (filter === 'all' || filter === 'resources') {
        fetches.push(
          fetch(`/api/infrastructure?search=${encodeURIComponent(searchQuery)}`)
            .then(r => r.ok ? r.json() : [])
            .then((items: Array<{ id: string; name: string; type: string; status: string; region: string }>) => {
              items.forEach(item => {
                allResults.push({
                  id: item.id,
                  type: 'resource',
                  title: item.name,
                  subtitle: `${item.type} · ${item.status} · ${item.region}`,
                  status: item.status,
                  view: 'infrastructure',
                })
              })
            })
            .catch(() => {})
        )
      }

      if (filter === 'all' || filter === 'alerts') {
        fetches.push(
          fetch(`/api/alerts?search=${encodeURIComponent(searchQuery)}`)
            .then(r => r.ok ? r.json() : [])
            .then((items: Array<{ id: string; title: string; severity: string; status: string; service: string }>) => {
              items.forEach(item => {
                allResults.push({
                  id: item.id,
                  type: 'alert',
                  title: item.title,
                  subtitle: `${item.severity} · ${item.status} · ${item.service}`,
                  status: item.severity,
                  view: 'alerts',
                })
              })
            })
            .catch(() => {})
        )
      }

      if (filter === 'all' || filter === 'deployments') {
        fetches.push(
          fetch(`/api/deployments?search=${encodeURIComponent(searchQuery)}`)
            .then(r => r.ok ? r.json() : [])
            .then((items: Array<{ id: string; service: string; version: string; status: string; environment: string }>) => {
              items.forEach(item => {
                allResults.push({
                  id: item.id,
                  type: 'deployment',
                  title: `${item.service} ${item.version}`,
                  subtitle: `${item.status} · ${item.environment}`,
                  status: item.status,
                  view: 'deployments',
                })
              })
            })
            .catch(() => {})
        )
      }

      await Promise.all(fetches)

      setResults(allResults.slice(0, 15))
    } catch {
      setResults([])
    } finally {
      setLoading(false)
    }
  }, [])

  const debouncedSearch = useCallback((value: string) => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current)
    }
    debounceRef.current = setTimeout(() => {
      handleSearch(value, activeFilter)
    }, 300)
  }, [handleSearch, activeFilter])

  const handleInputChange = (value: string) => {
    setQuery(value)
    debouncedSearch(value)
  }

  const handleFilterChange = (filter: FilterType) => {
    setActiveFilter(filter)
    if (query.trim().length >= 2) {
      handleSearch(query, filter)
    }
  }

  const handleSelect = (result: SearchResult) => {
    setCurrentView(result.view)
    setOpen(false)
    setQuery('')
    setResults([])
  }

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        // Let command palette handle this
        return
      }
      if (e.key === 'Escape' && open) {
        setOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open])

  useEffect(() => {
    if (open && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 100)
    }
  }, [open])

  // Close on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    if (open) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [open])

  const groupedResults = results.reduce((acc, result) => {
    if (!acc[result.type]) acc[result.type] = []
    acc[result.type].push(result)
    return acc
  }, {} as Record<string, SearchResult[]>)

  const typeLabels: Record<string, string> = {
    service: 'Services',
    resource: 'Resources',
    alert: 'Alerts',
    deployment: 'Deployments',
  }

  return (
    <div ref={containerRef} className="relative">
      {/* Search Trigger Button */}
      <Button
        variant="ghost"
        size="sm"
        className="hidden lg:flex h-8 px-3 text-xs text-muted-foreground gap-2 w-64 justify-start border border-border/40 hover:border-border/70 hover:bg-muted/40 transition-all"
        onClick={() => setOpen(true)}
      >
        <Search className="h-3.5 w-3.5 text-muted-foreground/60" />
        <span className="text-muted-foreground/60">Search entities...</span>
        <kbd className="pointer-events-none ml-auto inline-flex h-5 select-none items-center rounded border border-border/50 bg-muted/80 px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
          ⌘K
        </kbd>
      </Button>

      {/* Mobile search button */}
      <Button
        variant="ghost"
        size="sm"
        className="lg:hidden flex h-8 w-8 p-0 text-muted-foreground"
        onClick={() => setOpen(true)}
      >
        <Search className="h-4 w-4" />
      </Button>

      {/* Search Dropdown */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-full mt-2 w-[420px] max-w-[calc(100vw-2rem)] bg-popover border border-border/70 rounded-xl shadow-xl shadow-black/10 z-50 overflow-hidden"
          >
            {/* Search Input */}
            <div className="flex items-center gap-2 p-3 border-b border-border/50">
              <Search className="h-4 w-4 text-muted-foreground shrink-0" />
              <Input
                ref={inputRef}
                value={query}
                onChange={(e) => handleInputChange(e.target.value)}
                placeholder="Search services, resources, alerts, deployments..."
                className="h-8 text-xs border-0 shadow-none focus-visible:ring-0 px-0 bg-transparent"
              />
              {query && (
                <button
                  onClick={() => { setQuery(''); setResults([]); }}
                  className="p-0.5 rounded hover:bg-muted transition-colors"
                >
                  <X className="h-3.5 w-3.5 text-muted-foreground" />
                </button>
              )}
              {loading && (
                <Loader2 className="h-3.5 w-3.5 text-muted-foreground animate-spin shrink-0" />
              )}
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center gap-1 px-3 py-2 border-b border-border/30 bg-muted/20">
              <Filter className="h-3 w-3 text-muted-foreground mr-1" />
              {filterOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => handleFilterChange(option.value)}
                  className={`px-2 py-1 rounded-md text-[10px] font-medium transition-all duration-150 ${
                    activeFilter === option.value
                      ? 'bg-primary/15 text-primary border border-primary/25'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>

            {/* Results */}
            <ScrollArea className="max-h-[300px]">
              {query.trim().length < 2 ? (
                <div className="flex items-center justify-center py-8 text-xs text-muted-foreground">
                  <span>Type at least 2 characters to search</span>
                </div>
              ) : results.length === 0 && !loading ? (
                <div className="flex items-center justify-center py-8 text-xs text-muted-foreground">
                  <span>No results found for &quot;{query}&quot;</span>
                </div>
              ) : (
                <div className="py-1">
                  {Object.entries(groupedResults).map(([type, items]) => (
                    <div key={type}>
                      <div className="px-3 py-1.5 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                        {typeLabels[type] || type} ({items.length})
                      </div>
                      {items.map((result) => (
                        <button
                          key={result.id}
                          onClick={() => handleSelect(result)}
                          className="w-full flex items-center gap-3 px-3 py-2 hover:bg-muted/50 transition-colors text-left"
                        >
                          <div className="flex items-center gap-2 shrink-0">
                            <div className={`h-2 w-2 rounded-full ${getStatusDot(result.status || '')}`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-medium text-foreground truncate">
                              {result.title}
                            </p>
                            <p className="text-[10px] text-muted-foreground truncate">
                              {result.subtitle}
                            </p>
                          </div>
                          <Badge
                            variant="outline"
                            className={`text-[9px] px-1.5 py-0 shrink-0 ${getTypeBadgeStyle(result.type)}`}
                          >
                            {type === 'service' ? 'Service' : type === 'resource' ? 'Resource' : type === 'alert' ? 'Alert' : 'Deploy'}
                          </Badge>
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>

            {/* Footer */}
            <div className="flex items-center justify-between px-3 py-2 border-t border-border/30 bg-muted/10">
              <span className="text-[10px] text-muted-foreground">
                {results.length} results
              </span>
              <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                <kbd className="inline-flex h-4 items-center rounded border border-border/50 bg-muted/80 px-1 font-mono text-[9px]">↑↓</kbd>
                <span>navigate</span>
                <kbd className="inline-flex h-4 items-center rounded border border-border/50 bg-muted/80 px-1 font-mono text-[9px]">↵</kbd>
                <span>select</span>
                <kbd className="inline-flex h-4 items-center rounded border border-border/50 bg-muted/80 px-1 font-mono text-[9px]">esc</kbd>
                <span>close</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
