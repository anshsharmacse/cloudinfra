import { create } from 'zustand'

export type ViewType = 'dashboard' | 'services' | 'infrastructure' | 'alerts' | 'deployments' | 'terraform' | 'traces'

interface AppState {
  currentView: ViewType
  setCurrentView: (view: ViewType) => void
  commandPaletteOpen: boolean
  setCommandPaletteOpen: (open: boolean) => void
  selectedServiceId: string | null
  setSelectedServiceId: (id: string | null) => void
  refreshCounter: number
  incrementRefreshCounter: () => void
  notificationPanelOpen: boolean
  setNotificationPanelOpen: (open: boolean) => void
  readNotifications: Set<string>
  markNotificationRead: (id: string) => void
  markAllNotificationsRead: () => void
  wsConnected: boolean
  setWsConnected: (connected: boolean) => void
  shortcutsOpen: boolean
  setShortcutsOpen: (open: boolean) => void
  dashboardSettingsOpen: boolean
  setDashboardSettingsOpen: (open: boolean) => void
  kpiCardOrder: string[]
  setKpiCardOrder: (order: string[]) => void
  visibleCharts: Record<string, boolean>
  setVisibleChart: (key: string, visible: boolean) => void
}

export const useAppStore = create<AppState>((set) => ({
  currentView: 'dashboard',
  setCurrentView: (view) => set({ currentView: view }),
  commandPaletteOpen: false,
  setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),
  selectedServiceId: null,
  setSelectedServiceId: (id) => set({ selectedServiceId: id }),
  refreshCounter: 0,
  incrementRefreshCounter: () => set((s) => ({ refreshCounter: s.refreshCounter + 1 })),
  notificationPanelOpen: false,
  setNotificationPanelOpen: (open) => set({ notificationPanelOpen: open }),
  readNotifications: new Set<string>(),
  markNotificationRead: (id) =>
    set((s) => ({
      readNotifications: new Set([...s.readNotifications, id]),
    })),
  markAllNotificationsRead: () =>
    set((s) => ({
      readNotifications: new Set(s.readNotifications),
    })),
  wsConnected: false,
  setWsConnected: (connected) => set({ wsConnected: connected }),
  shortcutsOpen: false,
  setShortcutsOpen: (open) => set({ shortcutsOpen: open }),
  dashboardSettingsOpen: false,
  setDashboardSettingsOpen: (open) => set({ dashboardSettingsOpen: open }),
  kpiCardOrder: ['servicesHealth', 'totalResources', 'monthlyCost', 'activeAlerts'],
  setKpiCardOrder: (order) => set({ kpiCardOrder: order }),
  visibleCharts: {
    throughput: true,
    errorRate: true,
    latency: true,
    regionMap: true,
    systemResources: true,
    recentAlerts: true,
    recentDeployments: true,
  },
  setVisibleChart: (key, visible) =>
    set((s) => ({
      visibleCharts: { ...s.visibleCharts, [key]: visible },
    })),
}))
