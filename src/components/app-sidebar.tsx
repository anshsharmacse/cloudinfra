'use client'

import { useState, useEffect, useCallback } from 'react'
import {
  LayoutDashboard,
  Server,
  Cloud,
  AlertTriangle,
  Rocket,
  ChevronDown,
  Moon,
  Sun,
  Blocks,
  GitGraph,
  Plus,
  Pencil,
  Trash2,
} from 'lucide-react'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
} from '@/components/ui/sidebar'
import { useAppStore, type ViewType } from '@/lib/store'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Switch } from '@/components/ui/switch'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { CrudDialog, FormField } from '@/components/crud-dialog'
import { useToast } from '@/hooks/use-toast'
import { useTheme } from 'next-themes'

const navItems: {
  view: ViewType
  label: string
  icon: React.ElementType
  badge?: string
  badgeColor?: string
}[] = [
  { view: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { view: 'services', label: 'Services', icon: Server },
  { view: 'infrastructure', label: 'Infrastructure', icon: Cloud },
  {
    view: 'alerts',
    label: 'Alerts',
    icon: AlertTriangle,
    badge: '3',
    badgeColor: 'text-amber-400',
  },
  { view: 'deployments', label: 'Deployments', icon: Rocket },
  {
    view: 'terraform',
    label: 'Terraform',
    icon: Blocks,
    badge: '2',
    badgeColor: 'text-amber-400',
  },
  { view: 'traces', label: 'Traces', icon: GitGraph },
]

interface TeamMember {
  id: string
  name: string
  email: string
  role: string
  status: string
  avatarColor: string
  initials: string
}

interface TeamFormData {
  name: string
  email: string
  role: string
}

const defaultTeamForm: TeamFormData = {
  name: '',
  email: '',
  role: 'engineer',
}

const statusColorMap: Record<string, string> = {
  online: 'bg-emerald-500',
  away: 'bg-amber-500',
  offline: 'bg-slate-500',
}

const fallbackTeam: TeamMember[] = [
  { id: '1', name: 'Sarah Chen', email: 'sarah@cloudinfra.io', role: 'admin', status: 'online', avatarColor: '#10b981', initials: 'SC' },
  { id: '2', name: 'Alex Kumar', email: 'alex@cloudinfra.io', role: 'engineer', status: 'online', avatarColor: '#0ea5e9', initials: 'AK' },
  { id: '3', name: 'Maria Garcia', email: 'maria@cloudinfra.io', role: 'engineer', status: 'away', avatarColor: '#f59e0b', initials: 'MG' },
  { id: '4', name: 'James Wilson', email: 'james@cloudinfra.io', role: 'viewer', status: 'offline', avatarColor: '#ef4444', initials: 'JW' },
]

export function AppSidebar() {
  const { currentView, setCurrentView } = useAppStore()
  const { theme, setTheme } = useTheme()
  const [env, setEnv] = useState<'production' | 'staging'>('production')

  // Team CRUD state
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>(fallbackTeam)
  const [crudOpen, setCrudOpen] = useState(false)
  const [crudMode, setCrudMode] = useState<'create' | 'edit' | 'delete'>('create')
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null)
  const [formData, setFormData] = useState<TeamFormData>(defaultTeamForm)
  const { toast } = useToast()

  const fetchTeam = useCallback(async () => {
    try {
      const res = await fetch('/api/team')
      if (res.ok) {
        const json = await res.json()
        if (json.length > 0) {
          setTeamMembers(json)
        }
      }
    } catch {
      // Use fallback
    }
  }, [])

  useEffect(() => {
    fetchTeam()
  }, [fetchTeam])

  const handleAddMember = () => {
    setFormData(defaultTeamForm)
    setSelectedMember(null)
    setCrudMode('create')
    setCrudOpen(true)
  }

  const handleEditMember = (member: TeamMember) => {
    setSelectedMember(member)
    setFormData({
      name: member.name,
      email: member.email,
      role: member.role,
    })
    setCrudMode('edit')
    setCrudOpen(true)
  }

  const handleDeleteMember = (member: TeamMember) => {
    setSelectedMember(member)
    setCrudMode('delete')
    setCrudOpen(true)
  }

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      toast({ title: 'Validation Error', description: 'Name is required', variant: 'destructive' })
      return
    }

    try {
      if (crudMode === 'create') {
        const res = await fetch('/api/team', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        })
        if (!res.ok) throw new Error('Failed to add member')
        toast({ title: 'Member Added', description: `${formData.name} joined the team` })
      } else if (crudMode === 'edit' && selectedMember) {
        const res = await fetch(`/api/team?id=${selectedMember.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        })
        if (!res.ok) throw new Error('Failed to update member')
        toast({ title: 'Member Updated', description: `${formData.name} has been updated` })
      }
      setCrudOpen(false)
      fetchTeam()
    } catch {
      toast({ title: 'Error', description: 'Failed to save member', variant: 'destructive' })
    }
  }

  const handleDeleteConfirm = async () => {
    if (!selectedMember) return
    try {
      const res = await fetch(`/api/team?id=${selectedMember.id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to remove')
      toast({ title: 'Member Removed', description: `${selectedMember.name} has been removed` })
      setCrudOpen(false)
      fetchTeam()
    } catch {
      toast({ title: 'Error', description: 'Failed to remove member', variant: 'destructive' })
    }
  }

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="px-4 py-4">
        <div className="flex items-center gap-2.5 group-data-[collapsible=icon]:justify-center">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 sidebar-logo-glow overflow-hidden">
            <img src="/logo.png" alt="Cloud Infrastructure" className="h-8 w-8 object-contain rounded-lg" />
          </div>
          <div className="flex flex-col group-data-[collapsible=icon]:hidden">
            <span className="text-sm font-bold tracking-tight text-foreground">
              Cloud Infrastructure
            </span>
            <span className="text-[10px] font-medium text-muted-foreground leading-none">
              Monitoring Dashboard
            </span>
          </div>
        </div>

        {/* Environment Toggle */}
        <div className="group-data-[collapsible=icon]:hidden mt-3">
          <div
            className="flex items-center justify-between rounded-lg px-2.5 py-1.5 cursor-pointer transition-colors hover:bg-muted/50"
            onClick={() => setEnv(env === 'production' ? 'staging' : 'production')}
          >
            <div className="flex items-center gap-2">
              <div className={`h-2 w-2 rounded-full ${env === 'production' ? 'bg-emerald-500' : 'bg-amber-500'} animate-pulse`} />
              <span className="text-[11px] font-medium text-muted-foreground">
                {env === 'production' ? 'Production' : 'Staging'}
              </span>
            </div>
            <ChevronDown className="h-3 w-3 text-muted-foreground/50" />
          </div>
        </div>
      </SidebarHeader>
      <SidebarSeparator />
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] uppercase tracking-widest">Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.filter(n => n.view !== 'terraform' && n.view !== 'traces').map((item) => (
                <SidebarMenuItem key={item.view}>
                  <SidebarMenuButton
                    isActive={currentView === item.view}
                    onClick={() => setCurrentView(item.view)}
                    tooltip={item.label}
                    className="group/nav relative transition-all duration-200"
                  >
                    <item.icon className="h-4 w-4 transition-transform duration-200 group-hover/nav:scale-110" />
                    <span className="transition-colors duration-200">{item.label}</span>
                    {currentView === item.view && (
                      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-[55%] rounded-r-full bg-gradient-to-b from-primary to-primary/60" />
                    )}
                  </SidebarMenuButton>
                  {item.badge && (
                    <SidebarMenuBadge className={`${item.badgeColor} badge-bounce`}>
                      {item.badge}
                    </SidebarMenuBadge>
                  )}
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Observability Section */}
        <SidebarGroup>
          <SidebarGroupLabel className="text-[10px] uppercase tracking-widest">Observability</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.filter(n => n.view === 'terraform' || n.view === 'traces').map((item) => (
                <SidebarMenuItem key={item.view}>
                  <SidebarMenuButton
                    isActive={currentView === item.view}
                    onClick={() => setCurrentView(item.view)}
                    tooltip={item.label}
                    className="group/nav relative transition-all duration-200"
                  >
                    <item.icon className="h-4 w-4 transition-transform duration-200 group-hover/nav:scale-110" />
                    <span className="transition-colors duration-200">{item.label}</span>
                    {currentView === item.view && (
                      <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-[55%] rounded-r-full bg-gradient-to-b from-primary to-primary/60" />
                    )}
                  </SidebarMenuButton>
                  {item.badge && (
                    <SidebarMenuBadge className={`${item.badgeColor} badge-bounce`}>
                      {item.badge}
                    </SidebarMenuBadge>
                  )}
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Team Section */}
        <SidebarGroup>
          <div className="flex items-center justify-between px-2 group-data-[collapsible=icon]:px-0">
            <SidebarGroupLabel className="text-[10px] uppercase tracking-widest group-data-[collapsible=icon]:hidden">
              Team ({teamMembers.length})
            </SidebarGroupLabel>
            <Button
              variant="ghost"
              size="sm"
              className="h-5 w-5 p-0 text-muted-foreground hover:text-foreground group-data-[collapsible=icon]:hidden"
              onClick={handleAddMember}
              aria-label="Add team member"
            >
              <Plus className="h-3.5 w-3.5" />
            </Button>
          </div>
          <SidebarGroupContent className="group-data-[collapsible=icon]:hidden relative">
            <div className="flex flex-col gap-1 px-2">
              {teamMembers.map((member) => (
                <div
                  key={member.id}
                  className="group/member flex items-center gap-2.5 rounded-lg px-1.5 py-2 transition-all duration-200 hover:bg-muted/60 hover:shadow-sm"
                >
                  <div className="relative">
                    <Avatar className="h-6 w-6">
                      <AvatarFallback
                        className="text-[9px] font-bold text-white"
                        style={{ backgroundColor: member.avatarColor }}
                      >
                        {member.initials}
                      </AvatarFallback>
                    </Avatar>
                    <div className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-background ${statusColorMap[member.status] || 'bg-slate-500'}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] font-medium text-foreground truncate">{member.name}</p>
                    <p className="text-[9px] text-muted-foreground capitalize">{member.status}</p>
                  </div>
                  <div className="hidden group-hover/member:flex items-center gap-0.5">
                    <button
                      onClick={() => handleEditMember(member)}
                      className="p-1 rounded-md bg-muted/60 hover:bg-muted transition-all"
                      aria-label="Edit member"
                    >
                      <Pencil className="h-3 w-3 text-muted-foreground hover:text-foreground" />
                    </button>
                    <button
                      onClick={() => handleDeleteMember(member)}
                      className="p-1 rounded-md bg-muted/60 hover:bg-red-500/15 transition-all"
                      aria-label="Remove member"
                    >
                      <Trash2 className="h-3 w-3 text-muted-foreground hover:text-red-500" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            {/* Gradient fade overlay at bottom of team section */}
            <div className="team-section-fade" />
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarSeparator />
        {/* Theme Toggle */}
        <div className="group-data-[collapsible=icon]:hidden flex items-center justify-between px-3 py-2">
          <div className="flex items-center gap-2">
            {theme === 'dark' ? (
              <Moon className="h-3.5 w-3.5 text-muted-foreground" />
            ) : (
              <Sun className="h-3.5 w-3.5 text-muted-foreground" />
            )}
            <span className="text-[11px] text-muted-foreground font-medium">
              {theme === 'dark' ? 'Dark' : 'Light'} Mode
            </span>
          </div>
          <Switch
            checked={theme === 'dark'}
            onCheckedChange={(checked) => setTheme(checked ? 'dark' : 'light')}
            className="scale-75"
          />
        </div>

        {/* User Avatar Footer */}
        <div className="flex items-center gap-2.5 px-3 py-2 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
          <div className="relative">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="bg-primary/20 text-primary text-xs font-bold">
                AS
              </AvatarFallback>
            </Avatar>
            <div className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-background bg-emerald-500" />
          </div>
          <div className="flex flex-col group-data-[collapsible=icon]:hidden">
            <span className="text-xs font-semibold text-foreground">Ansh Sharma</span>
            <span className="text-[10px] text-muted-foreground">admin</span>
          </div>
        </div>

        {/* System Status */}
        <div className="flex items-center gap-2 px-3 py-2 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0 border-t border-border/50">
          <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
          <span className="text-[10px] font-medium text-muted-foreground group-data-[collapsible=icon]:hidden">
            All Systems Operational
          </span>
        </div>

        {/* Decorative gradient line above Made by Ansh */}
        <div className="group-data-[collapsible=icon]:hidden mx-3">
          <div className="h-px sidebar-footer-gradient-line" />
        </div>

        {/* Made by Ansh Branding */}
        <div className="flex items-center justify-center px-3 py-3 group-data-[collapsible=icon]:px-0">
          <div className="flex items-center gap-2 group-data-[collapsible=icon]:hidden">
            <span className="text-sm text-rose-500 sidebar-heart-icon animate-pulse">♥</span>
            <span className="text-xs font-bold text-foreground tracking-wide">
              Made by Ansh
            </span>
          </div>
          <img src="/logo.png" alt="Cloud Infra" className="h-5 w-5 rounded group-data-[collapsible=icon]:block hidden" />
        </div>
      </SidebarFooter>
      <SidebarRail />

      {/* Team Member CRUD Dialog */}
      <CrudDialog
        open={crudOpen}
        onOpenChange={setCrudOpen}
        title="Team Member"
        mode={crudMode}
        onSubmit={handleSubmit}
        onDelete={handleDeleteConfirm}
        submitLabel={crudMode === 'edit' ? 'Save Changes' : 'Add Member'}
      >
        <div className="grid gap-4">
          <FormField label="Name" required>
            <Input
              value={formData.name}
              onChange={(e) => setFormData((f) => ({ ...f, name: e.target.value }))}
              placeholder="Full name"
              className="h-8 text-xs input-glow"
            />
          </FormField>
          <FormField label="Email">
            <Input
              value={formData.email}
              onChange={(e) => setFormData((f) => ({ ...f, email: e.target.value }))}
              placeholder="name@company.com"
              className="h-8 text-xs input-glow"
              type="email"
            />
          </FormField>
          <FormField label="Role">
            <Select value={formData.role} onValueChange={(v) => setFormData((f) => ({ ...f, role: v }))}>
              <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="admin">Admin</SelectItem>
                <SelectItem value="engineer">Engineer</SelectItem>
                <SelectItem value="viewer">Viewer</SelectItem>
              </SelectContent>
            </Select>
          </FormField>
        </div>
      </CrudDialog>
    </Sidebar>
  )
}
