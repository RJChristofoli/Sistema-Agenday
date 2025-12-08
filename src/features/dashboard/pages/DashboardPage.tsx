'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Calendar, Users, DollarSign, UserCheck, AlertCircle, Video } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { StatCard } from '@/components/ui/stat-card'
import { StatusBadge } from '@/components/ui/status-badge'
import { Button } from '@/components/ui/button'
import { useDashboard } from '../hooks/useDashboard'
import { dashboardService } from '../services/dashboardService'

export function DashboardPage() {
  const { professional, todayAppointments, pendingPayments, noShows, unreadNotifications, loading } =
    useDashboard()
  const [stats, setStats] = useState({
    todayAppointments: 0,
    activePatients: 0,
    monthlyRevenue: 0,
    attendanceRate: 0,
  })

  useEffect(() => {
    async function loadStats() {
      try {
        const dashboardStats = await dashboardService.getStats()
        setStats(dashboardStats)
      } catch (error) {
        console.error('Error loading dashboard stats:', error)
      }
    }
    loadStats()
  }, [])

  const today = new Date()
  const formattedDate = today.toLocaleDateString('pt-BR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  if (loading) {
    return (
      <div className="p-6 lg:p-8">
        <div className="text-center py-12">
          <p className="text-muted-foreground">Carregando...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        title={`Olá, ${professional?.name.split(' ')[0] || 'Usuário'}!`}
        subtitle="Aqui está o resumo do seu dia"
        action={
          <Link href="/agenda">
            <Button className="btn-gradient gap-2">
              <Calendar className="h-4 w-4" />
              Ver Agenda Completa
            </Button>
          </Link>
        }
      />

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          title="Consultas Hoje"
          value={stats.todayAppointments}
          icon={Calendar}
          variant="primary"
        />
        <StatCard
          title="Pacientes Ativos"
          value={stats.activePatients}
          icon={Users}
          trend={{ value: 12, label: 'vs mês passado' }}
        />
        <StatCard
          title="Receita do Mês"
          value={`R$ ${stats.monthlyRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
          icon={DollarSign}
          variant="success"
          trend={{ value: 8, label: 'vs mês passado' }}
        />
        <StatCard
          title="Taxa de Presença"
          value={`${stats.attendanceRate}%`}
          icon={UserCheck}
          trend={{ value: -2, label: 'vs mês passado' }}
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Today's Schedule */}
        <div className="lg:col-span-2 bg-card rounded-xl border border-border p-6 animate-slide-up">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-foreground">Agenda de Hoje</h2>
            <span className="text-sm text-muted-foreground">{formattedDate}</span>
          </div>

          <div className="space-y-3">
            {todayAppointments.length > 0 ? (
              todayAppointments.map((appointment, index) => (
                <div
                  key={appointment.id}
                  className="flex items-center gap-4 p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="flex-shrink-0 w-16 text-center">
                    <span className="text-lg font-semibold text-foreground">{appointment.time}</span>
                    <p className="text-xs text-muted-foreground">{appointment.duration} min</p>
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground truncate">{appointment.patientName}</p>
                    <div className="flex items-center gap-2 mt-1">
                      {appointment.type === 'teleconsulta' && (
                        <span className="inline-flex items-center gap-1 text-xs text-info">
                          <Video className="h-3 w-3" />
                          Teleconsulta
                        </span>
                      )}
                      <StatusBadge status={appointment.status} />
                    </div>
                  </div>

                  <div className="flex-shrink-0">
                    <StatusBadge status={appointment.paymentStatus} />
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Calendar className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>Nenhuma consulta agendada para hoje</p>
              </div>
            )}
          </div>
        </div>

        {/* Alerts & Notifications */}
        <div className="space-y-6">
          {/* Alerts */}
          <div
            className="bg-card rounded-xl border border-border p-6 animate-slide-up"
            style={{ animationDelay: '0.2s' }}
          >
            <h2 className="text-lg font-semibold text-foreground mb-4">Alertas</h2>

            <div className="space-y-3">
              {pendingPayments > 0 && (
                <div className="flex items-start gap-3 p-3 rounded-lg bg-warning/5 border border-warning/20">
                  <DollarSign className="h-5 w-5 text-warning flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-foreground">{pendingPayments} pagamentos pendentes</p>
                    <Link href="/financeiro" className="text-xs text-primary hover:underline">
                      Ver detalhes
                    </Link>
                  </div>
                </div>
              )}

              {noShows > 0 && (
                <div className="flex items-start gap-3 p-3 rounded-lg bg-destructive/5 border border-destructive/20">
                  <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-foreground">{noShows} falta(s) recente(s)</p>
                    <Link href="/relatorios" className="text-xs text-primary hover:underline">
                      Ver relatório
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Recent Notifications */}
          <div
            className="bg-card rounded-xl border border-border p-6 animate-slide-up"
            style={{ animationDelay: '0.3s' }}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-foreground">Notificações</h2>
              <Link href="/notificacoes" className="text-sm text-primary hover:underline">
                Ver todas
              </Link>
            </div>

            <div className="space-y-3">
              {unreadNotifications.slice(0, 3).map((notification) => (
                <div key={notification.id} className="flex items-start gap-3 p-3 rounded-lg bg-muted/30">
                  <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground">{notification.title}</p>
                    <p className="text-xs text-muted-foreground truncate">{notification.message}</p>
                  </div>
                </div>
              ))}

              {unreadNotifications.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">Nenhuma notificação nova</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

