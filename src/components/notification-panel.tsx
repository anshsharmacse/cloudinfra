'use client'

import { useEffect, useState } from 'react'
import {
  Bell,
  CheckCheck,
  XCircle,
  AlertTriangle,
  Info,
  Clock,
  BellOff,
} from 'lucide-react'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { motion, AnimatePresence } from 'framer-motion'
import { useAppStore } from '@/lib/store'

interface Notification {
  id: string
  severity: 'critical' | 'warning' | 'info'
  title: string
  message: string
  service: string
  timestamp: string
  status: string
}

const fallbackNotifications: Notification[] = [
  { id: '1', severity: 'critical', title: 'API Gateway High Latency', message: 'P99 latency exceeded 2000ms threshold', service: 'api-gateway', timestamp: '2 min ago', status: 'firing' },
  { id: '2', severity: 'warning', title: 'Payment Service Memory Pressure', message: 'Memory usage exceeded 85% on 2 instances', service: 'payment-service', timestamp: '15 min ago', status: 'firing' },
  { id: '3', severity: 'warning', title: 'Database Connection Pool Near Capacity', message: 'Connection pool utilization at 88%', service: 'user-service', timestamp: '23 min ago', status: 'acknowledged' },
  { id: '4', severity: 'critical', title: 'Analytics Engine Unreachable', message: 'All health checks failing', service: 'analytics-engine', timestamp: '45 min ago', status: 'firing' },
  { id: '5', severity: 'info', title: 'Auto-scaling Event', message: 'Auth-service scaled from 2 to 3 instances', service: 'auth-service', timestamp: '1 hr ago', status: 'acknowledged' },
  { id: '6', severity: 'warning', title: 'High Error Rate on Search Service', message: 'Error rate increased to 2.3%', service: 'search-service', timestamp: '1 hr ago', status: 'firing' },
  { id: '7', severity: 'info', title: 'SSL Certificate Renewed', message: '*.cloud.example.com certificate renewed successfully', service: 'cloudfront', timestamp: '2 hr ago', status: 'resolved' },
  { id: '8', severity: 'info', title: 'S3 Bucket Permission Fixed', message: 'Overly permissive policy corrected', service: 'storage-service', timestamp: '2 hr ago', status: 'resolved' },
]

const severityConfig = {
  critical: {
    icon: XCircle,
    iconColor: 'text-red-500',
    badgeBg: 'bg-red-500/10 text-red-500 border-red-500/20',
    borderAccent: 'group-hover/notification:border-l-red-500/60',
    iconContainerBg: 'bg-red-500/10',
    dotColor: 'bg-red-500',
  },
  warning: {
    icon: AlertTriangle,
    iconColor: 'text-amber-500',
    badgeBg: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
    borderAccent: 'group-hover/notification:border-l-amber-500/60',
    iconContainerBg: 'bg-amber-500/10',
    dotColor: 'bg-amber-500',
  },
  info: {
    icon: Info,
    iconColor: 'text-sky-500',
    badgeBg: 'bg-sky-500/10 text-sky-500 border-sky-500/20',
    borderAccent: 'group-hover/notification:border-l-sky-500/60',
    iconContainerBg: 'bg-sky-500/10',
    dotColor: 'bg-sky-500',
  },
}

export function NotificationPanel() {
  const { notificationPanelOpen, setNotificationPanelOpen, readNotifications, markNotificationRead } = useAppStore()
  const [notifications, setNotifications] = useState<Notification[]>(fallbackNotifications)

  useEffect(() => {
    if (notificationPanelOpen) {
      let cancelled = false
      const load = async () => {
        try {
          const res = await fetch('/api/alerts?severity=critical&status=firing')
          if (res.ok && !cancelled) {
            const alerts = await res.json()
            if (Array.isArray(alerts) && alerts.length > 0) {
              const notifs = alerts.slice(0, 8).map((a: Record<string, string>) => ({
                id: a.id,
                severity: a.severity as Notification['severity'],
                title: a.title || 'Alert',
                message: a.message || a.description || '',
                service: a.service,
                timestamp: a.timestamp,
                status: a.status,
              }))
              setNotifications(notifs)
              return
            }
          }
        } catch {
          // use fallback
        }
        if (!cancelled) setNotifications(fallbackNotifications)
      }
      load()
      return () => { cancelled = true }
    }
  }, [notificationPanelOpen])

  const unreadCount = notifications.filter((n) => !readNotifications.has(n.id)).length

  const handleMarkAllRead = () => {
    notifications.forEach((n) => markNotificationRead(n.id))
  }

  return (
    <Sheet open={notificationPanelOpen} onOpenChange={setNotificationPanelOpen}>
      <SheetContent side="right" className="w-[380px] sm:w-[420px] p-0 notification-panel-glass">
        <SheetHeader className="p-4 pb-0">
          <div className="flex items-center justify-between">
            <div>
              <SheetTitle className="text-base">Notifications</SheetTitle>
              <SheetDescription className="text-xs">
                {unreadCount > 0 ? `${unreadCount} unread notifications` : 'All caught up!'}
              </SheetDescription>
            </div>
            {unreadCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                className="h-8 text-xs gap-1.5 text-muted-foreground hover:text-foreground transition-colors duration-200"
                onClick={handleMarkAllRead}
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Mark all read
              </Button>
            )}
          </div>
        </SheetHeader>
        <Separator className="mt-2" />
        <ScrollArea className="flex-1 h-[calc(100vh-100px)]">
          <div className="p-2">
            <AnimatePresence mode="popLayout">
              {notifications.length === 0 ? (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.25 }}
                  className="flex flex-col items-center justify-center py-16 px-4"
                >
                  <div className="h-16 w-16 rounded-full bg-muted/30 flex items-center justify-center mb-4 ring-1 ring-muted/50">
                    <BellOff className="h-7 w-7 text-muted-foreground/30" />
                  </div>
                  <p className="text-sm font-semibold text-muted-foreground/50">No notifications</p>
                  <p className="text-xs text-muted-foreground/30 mt-1.5">You&apos;re all caught up — nothing to see here.</p>
                </motion.div>
              ) : (
                notifications.map((notification, index) => {
                  const isRead = readNotifications.has(notification.id)
                  const config = severityConfig[notification.severity]
                  const Icon = config.icon
                  return (
                    <motion.button
                      key={notification.id}
                      layout
                      initial={{ opacity: 0, x: 12, scale: 0.98 }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      exit={{ opacity: 0, x: -20, scale: 0.96 }}
                      transition={{
                        duration: 0.3,
                        delay: index * 0.04,
                        layout: { duration: 0.2 },
                      }}
                      onClick={() => markNotificationRead(notification.id)}
                      className={`group/notification w-full text-left p-3 rounded-lg mb-1 transition-all duration-200 notification-item-hover border-l-2 border-l-transparent ${config.borderAccent} ${
                        !isRead ? 'bg-muted/15 border-l-muted-foreground/10' : ''
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <div className={`shrink-0 mt-0.5 flex items-center justify-center h-7 w-7 rounded-md transition-all duration-200 ${config.iconContainerBg} group-hover/notification:scale-110`}>
                          <Icon className={`h-3.5 w-3.5 ${config.iconColor}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <div className="flex items-center gap-1.5">
                              {!isRead && <div className={`h-1.5 w-1.5 rounded-full ${config.dotColor}`} />}
                              <h4 className={`text-xs ${!isRead ? 'font-semibold' : 'font-medium text-muted-foreground'} truncate`}>{notification.title}</h4>
                            </div>
                            <Badge variant="outline" className={`text-[9px] font-medium px-1.5 py-0 ${config.badgeBg}`}>
                              {notification.severity}
                            </Badge>
                          </div>
                          <p className="text-[11px] text-muted-foreground/80 line-clamp-2 mb-1.5">
                            {notification.message}
                          </p>
                          <div className="flex items-center gap-3 text-[10px] text-muted-foreground/50">
                            <span className="font-mono">{notification.service}</span>
                            <span className="flex items-center gap-1">
                              <Clock className="h-2.5 w-2.5" />
                              {notification.timestamp}
                            </span>
                          </div>
                        </div>
                      </div>
                    </motion.button>
                  )
                })
              )}
            </AnimatePresence>
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  )
}

export function NotificationBell() {
  const { setNotificationPanelOpen, readNotifications } = useAppStore()
  const unreadCount = 3 - readNotifications.size

  return (
    <Button
      variant="ghost"
      size="sm"
      className="relative h-8 w-8 p-0 transition-colors duration-200 hover:bg-muted/80"
      onClick={() => setNotificationPanelOpen(true)}
      aria-label="Open notifications"
    >
      <Bell className="h-4 w-4 text-muted-foreground" />
      {unreadCount > 0 && (
        <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white ring-2 ring-background">
          {unreadCount}
        </span>
      )}
    </Button>
  )
}
