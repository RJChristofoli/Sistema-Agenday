'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Calendar,
  Users,
  FileText,
  DollarSign,
  Video,
  MessageSquare,
  BarChart3,
  Settings,
  Bell,
  ChevronLeft,
  ChevronRight,
  Menu,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useState, useMemo } from 'react'
import { mockNotifications } from '@/data/mockData'
import { useSidebarContext } from '@/contexts/SidebarContext'
import { useAuth } from '@/contexts/AuthContext'

const allNavItems = [
  { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', roles: ['psicologo'] as const },
  { path: '/agenda', icon: Calendar, label: 'Agenda', roles: ['psicologo'] as const },
  { path: '/pacientes', icon: Users, label: 'Pacientes', roles: ['psicologo'] as const },
  { path: '/prontuario', icon: FileText, label: 'Prontuário', roles: ['psicologo'] as const },
  { path: '/financeiro', icon: DollarSign, label: 'Financeiro', roles: ['psicologo'] as const },
  { path: '/teleconsulta', icon: Video, label: 'Teleconsulta', roles: ['psicologo'] as const },
  { path: '/comunicacoes', icon: MessageSquare, label: 'Comunicações', roles: ['psicologo'] as const },
  { path: '/relatorios', icon: BarChart3, label: 'Relatórios', roles: ['psicologo'] as const },
  { path: '/configuracoes', icon: Settings, label: 'Configurações', roles: ['psicologo'] as const },
]

const patientNavItems = [
  { path: '/portal-paciente/dashboard', icon: LayoutDashboard, label: 'Dashboard', roles: ['paciente'] as const },
  { path: '/portal-paciente/consultas', icon: Calendar, label: 'Minhas Consultas', roles: ['paciente'] as const },
  { path: '/portal-paciente/agendar', icon: Calendar, label: 'Agendar Consulta', roles: ['paciente'] as const },
  { path: '/portal-paciente/recibos', icon: DollarSign, label: 'Recibos', roles: ['paciente'] as const },
  { path: '/portal-paciente/historico', icon: FileText, label: 'Histórico', roles: ['paciente'] as const },
]

export function Sidebar() {
  const { collapsed, setCollapsed } = useSidebarContext()
  const { user } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)
  const pathname = usePathname()

  const navItems = useMemo(() => {
    if (!user) return []
    if (user.role === 'paciente') {
      return patientNavItems
    }
    return allNavItems
  }, [user])

  const unreadNotifications = mockNotifications.filter((n) => !n.read).length

  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-card rounded-lg shadow-md border border-border"
      >
        <Menu className="h-5 w-5 text-foreground" />
      </button>

      {/* Overlay for mobile */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-foreground/20 backdrop-blur-sm z-40"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed left-0 top-0 h-screen bg-sidebar border-r border-sidebar-border z-40 transition-all duration-300 flex flex-col',
          collapsed ? 'w-20' : 'w-64',
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        )}
      >
        {/* Logo */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-sidebar-border">
          {!collapsed && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <Calendar className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="font-bold text-xl text-foreground">Agenday</span>
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:flex p-1.5 rounded-lg hover:bg-sidebar-accent transition-colors"
          >
            {collapsed ? (
              <ChevronRight className="h-5 w-5 text-muted-foreground" />
            ) : (
              <ChevronLeft className="h-5 w-5 text-muted-foreground" />
            )}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive =
              pathname === item.path || (item.path !== '/dashboard' && pathname?.startsWith(item.path))

            return (
              <Link
                key={item.path}
                href={item.path}
                onClick={() => setMobileOpen(false)}
                className={cn('nav-item', isActive && 'active')}
              >
                <item.icon className="h-5 w-5 flex-shrink-0" />
                {!collapsed && <span>{item.label}</span>}
              </Link>
            )
          })}
        </nav>

        {/* Bottom section */}
        <div className="p-3 border-t border-sidebar-border space-y-1">
          <Link
            href="/notificacoes"
            onClick={() => setMobileOpen(false)}
            className={cn('nav-item relative', pathname === '/notificacoes' && 'active')}
          >
            <Bell className="h-5 w-5 flex-shrink-0" />
            {!collapsed && <span>Notificações</span>}
            {unreadNotifications > 0 && (
              <span
                className={cn(
                  'absolute bg-destructive text-destructive-foreground text-xs font-medium rounded-full',
                  collapsed ? 'top-0 right-0 w-5 h-5 flex items-center justify-center' : 'ml-auto px-2 py-0.5',
                )}
              >
                {unreadNotifications}
              </span>
            )}
          </Link>
        </div>
      </aside>
    </>
  )
}


