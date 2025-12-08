'use client'

import { useMemo } from 'react'
import { BarChart3, Calendar, Users, DollarSign, UserX, Download, TrendingDown } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { StatCard } from '@/components/ui/stat-card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale/pt-BR'
import { useReports } from '../hooks/useReports'

const monthNames = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']
const dayNames = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

export function ReportsPage() {
  const {
    period,
    setPeriod,
    summaryStats,
    appointmentStats,
    paymentStats,
    patientStats,
    appointments,
    loading,
  } = useReports()

  const handleExport = (format: string) => {
    toast.success(`Relatório exportado em ${format.toUpperCase()}!`)
  }

  // Dados para gráfico de consultas por dia
  const appointmentsByDay = useMemo(() => {
    const dayCounts: Record<string, { scheduled: number; completed: number }> = {}
    dayNames.forEach((day) => {
      dayCounts[day] = { scheduled: 0, completed: 0 }
    })

    appointments.forEach((apt) => {
      const date = new Date(apt.date)
      const dayName = dayNames[date.getDay()]
      if (dayCounts[dayName]) {
        dayCounts[dayName].scheduled++
        if (apt.status === 'completed') {
          dayCounts[dayName].completed++
        }
      }
    })

    return dayCounts
  }, [appointments])

  // Dados para gráfico de receita mensal
  const monthlyRevenue = useMemo(() => {
    return paymentStats.monthly.slice(-4) // Últimos 4 meses
  }, [paymentStats.monthly])

  // Dados para gráfico de novos pacientes
  const newPatientsByMonth = useMemo(() => {
    return patientStats.byMonth.slice(-4) // Últimos 4 meses
  }, [patientStats.byMonth])

  // Consultas de hoje
  const todayAppointments = useMemo(() => {
    const today = new Date().toISOString().split('T')[0]
    return appointments.filter((apt) => apt.date === today)
  }, [appointments])

  const todayStats = useMemo(() => {
    const total = todayAppointments.length
    const presencial = todayAppointments.filter((apt) => apt.type === 'presencial').length
    const teleconsulta = todayAppointments.filter((apt) => apt.type === 'teleconsulta').length
    const expectedRevenue = todayAppointments.reduce((sum, apt) => sum + apt.value, 0)

    return { total, presencial, teleconsulta, expectedRevenue }
  }, [todayAppointments])

  // Faltas
  const absences = useMemo(() => {
    return appointments.filter(
      (apt) => apt.status === 'no-show' || apt.status === 'cancelled'
    )
  }, [appointments])

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value)
  }

  if (loading) {
    return (
      <div className="p-6 lg:p-8">
        <PageHeader title="Relatórios" subtitle="Análises e métricas do consultório" />
        <div className="flex items-center justify-center h-64">
          <p className="text-muted-foreground">Carregando...</p>
        </div>
      </div>
    )
  }

  const maxDayValue = Math.max(
    ...Object.values(appointmentsByDay).map((d) => Math.max(d.scheduled, d.completed)),
    1
  )

  const maxRevenueValue = monthlyRevenue.length > 0 
    ? Math.max(...monthlyRevenue.map((m) => m.amount || 0), 1)
    : 1
  const maxPatientsValue = Math.max(...newPatientsByMonth.map((m) => m.count), 1)

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        title="Relatórios"
        subtitle="Análises e métricas do consultório"
        action={
          <div className="flex gap-2">
            <Select value={period} onValueChange={(v) => setPeriod(v as any)}>
              <SelectTrigger className="w-[160px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="week">Esta semana</SelectItem>
                <SelectItem value="month">Este mês</SelectItem>
                <SelectItem value="quarter">Trimestre</SelectItem>
                <SelectItem value="year">Este ano</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" className="gap-2" onClick={() => handleExport('pdf')}>
              <Download className="h-4 w-4" />
              Exportar
            </Button>
          </div>
        }
      />

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          title="Consultas Realizadas"
          value={summaryStats.completedAppointments.toString()}
          icon={Calendar}
          variant="primary"
        />
        <StatCard
          title="Taxa de Faltas"
          value={`${summaryStats.absenceRate}%`}
          icon={UserX}
          variant="warning"
        />
        <StatCard
          title="Receita Total"
          value={formatCurrency(summaryStats.totalRevenue)}
          icon={DollarSign}
          variant="success"
        />
        <StatCard
          title="Novos Pacientes"
          value={summaryStats.newPatients.toString()}
          icon={Users}
        />
      </div>

      <Tabs defaultValue="agenda" className="space-y-6">
        <TabsList>
          <TabsTrigger value="agenda">Agenda</TabsTrigger>
          <TabsTrigger value="financial">Financeiro</TabsTrigger>
          <TabsTrigger value="patients">Pacientes</TabsTrigger>
          <TabsTrigger value="absences">Faltas</TabsTrigger>
        </TabsList>

        <TabsContent value="agenda" className="animate-fade-in">
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Appointments Chart */}
            <div className="bg-card rounded-xl border border-border p-6">
              <h3 className="font-semibold text-foreground mb-6">Consultas por Dia</h3>
              <div className="h-64 flex items-end justify-between gap-2">
                {dayNames.slice(1, 7).map((day) => {
                  const dayData = appointmentsByDay[day] || { scheduled: 0, completed: 0 }
                  const scheduledHeight = (dayData.scheduled / maxDayValue) * 100
                  const completedHeight = (dayData.completed / maxDayValue) * 100

                  const completedPercent = scheduledHeight > 0 ? (completedHeight / scheduledHeight) * 100 : 0

                  return (
                    <div key={day} className="flex-1 flex flex-col items-center gap-2">
                      <div className="w-full relative" style={{ height: '200px' }}>
                        <div
                          className="w-full bg-primary/20 rounded-t-lg transition-all hover:bg-primary/30 absolute bottom-0"
                          style={{ height: `${scheduledHeight}%` }}
                        >
                          <div
                            className="w-full bg-primary rounded-t-lg transition-all absolute bottom-0"
                            style={{ height: `${completedPercent}%` }}
                          />
                        </div>
                      </div>
                      <span className="text-xs text-muted-foreground">{day}</span>
                      <span className="text-xs font-medium text-foreground">
                        {dayData.completed}/{dayData.scheduled}
                      </span>
                    </div>
                  )
                })}
              </div>
              <div className="flex items-center justify-center gap-6 mt-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-primary" />
                  <span className="text-xs text-muted-foreground">Realizadas</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-primary/20" />
                  <span className="text-xs text-muted-foreground">Agendadas</span>
                </div>
              </div>
            </div>

            {/* Daily Summary */}
            <div className="bg-card rounded-xl border border-border p-6">
              <h3 className="font-semibold text-foreground mb-6">
                Resumo do Dia - {format(new Date(), "dd 'de' MMMM", { locale: ptBR })}
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                  <span className="text-muted-foreground">Total de consultas</span>
                  <span className="font-semibold text-foreground">{todayStats.total}</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                  <span className="text-muted-foreground">Presenciais</span>
                  <span className="font-semibold text-foreground">{todayStats.presencial}</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                  <span className="text-muted-foreground">Teleconsultas</span>
                  <span className="font-semibold text-foreground">{todayStats.teleconsulta}</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-success/10 rounded-lg">
                  <span className="text-muted-foreground">Receita esperada</span>
                  <span className="font-semibold text-success">
                    {formatCurrency(todayStats.expectedRevenue)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="financial" className="animate-fade-in">
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Revenue Chart */}
            <div className="bg-card rounded-xl border border-border p-6">
              <h3 className="font-semibold text-foreground mb-6">Receita Mensal</h3>
              {monthlyRevenue.length > 0 ? (
                <div className="h-80 flex items-end justify-between gap-3">
                  {monthlyRevenue.map((monthData) => {
                    const monthDate = new Date(monthData.month + '-01')
                    const monthName = monthNames[monthDate.getMonth()]
                    const amount = monthData.amount || 0
                    const height = maxRevenueValue > 0 ? Math.max((amount / maxRevenueValue) * 100, 10) : 10

                    return (
                      <div key={monthData.month} className="flex-1 flex flex-col items-center gap-2 max-w-[80px]">
                        <div className="w-full flex flex-col items-center gap-1">
                          <span className="text-xs font-semibold text-foreground mb-1">
                            {formatCurrency(amount)}
                          </span>
                          <div
                            className="w-full bg-gradient-to-t from-success to-success/70 rounded-t-lg transition-all hover:from-success/90 hover:to-success/60 hover:shadow-lg min-h-[40px] relative group"
                            style={{ height: `${height}%` }}
                          >
                            <div className="absolute inset-0 bg-success/20 rounded-t-lg opacity-0 group-hover:opacity-100 transition-opacity" />
                          </div>
                        </div>
                        <span className="text-sm font-medium text-foreground mt-2">{monthName}</span>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className="h-80 flex items-center justify-center">
                  <p className="text-muted-foreground">Nenhum dado disponível</p>
                </div>
              )}
            </div>

            {/* Payment Methods */}
            <div className="bg-card rounded-xl border border-border p-6">
              <h3 className="font-semibold text-foreground mb-6">Formas de Pagamento</h3>
              <div className="space-y-4">
                {Object.entries(paymentStats.byMethod).map(([method, data]) => {
                  const methodLabels: Record<string, string> = {
                    pix: 'PIX',
                    card: 'Cartão',
                    cash: 'Dinheiro',
                    transfer: 'Transferência',
                  }
                  const methodColors: Record<string, string> = {
                    pix: 'bg-primary',
                    card: 'bg-info',
                    cash: 'bg-warning',
                    transfer: 'bg-purple-500',
                  }

                  return (
                    <div key={method}>
                      <div className="flex justify-between mb-2">
                        <span className="text-sm text-muted-foreground">
                          {methodLabels[method] || method}
                        </span>
                        <span className="text-sm font-medium text-foreground">
                          {data.percentage.toFixed(1)}%
                        </span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className={`h-full ${methodColors[method] || 'bg-primary'} rounded-full`}
                          style={{ width: `${data.percentage}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="patients" className="animate-fade-in">
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="bg-card rounded-xl border border-border p-6">
              <h3 className="font-semibold text-foreground mb-6">Pacientes por Status</h3>
              <div className="flex items-center justify-center h-64">
                <div className="relative w-48 h-48">
                  <svg viewBox="0 0 100 100" className="transform -rotate-90">
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      fill="none"
                      stroke="hsl(var(--muted))"
                      strokeWidth="20"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      fill="none"
                      stroke="hsl(var(--success))"
                      strokeWidth="20"
                      strokeDasharray={`${(patientStats.active / patientStats.total) * 251.2} 251.2`}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-bold text-foreground">{patientStats.total}</span>
                    <span className="text-sm text-muted-foreground">Pacientes</span>
                  </div>
                </div>
              </div>
              <div className="flex justify-center gap-6 mt-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-success" />
                  <span className="text-sm text-muted-foreground">
                    Ativos ({patientStats.active})
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-muted" />
                  <span className="text-sm text-muted-foreground">
                    Inativos ({patientStats.inactive})
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-card rounded-xl border border-border p-6">
              <h3 className="font-semibold text-foreground mb-6">Novos Pacientes por Mês</h3>
              <div className="h-64 flex items-end justify-between gap-4">
                {newPatientsByMonth.map((monthData) => {
                  const monthDate = new Date(monthData.month + '-01')
                  const monthName = monthNames[monthDate.getMonth()]
                  const height = (monthData.count / maxPatientsValue) * 150

                  return (
                    <div key={monthData.month} className="flex-1 flex flex-col items-center gap-2">
                      <span className="text-lg font-semibold text-foreground">{monthData.count}</span>
                      <div
                        className="w-full bg-primary rounded-t-lg transition-all hover:bg-primary/80"
                        style={{ height: `${height}px` }}
                      />
                      <span className="text-xs text-muted-foreground">{monthName}</span>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="absences" className="animate-fade-in">
          <div className="bg-card rounded-xl border border-border p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-semibold text-foreground">Histórico de Faltas</h3>
              <div className="text-right">
                <p className="text-2xl font-bold text-foreground">{summaryStats.absenceRate}%</p>
                <p className="text-sm text-success flex items-center gap-1 justify-end">
                  <TrendingDown className="h-4 w-4" />
                  Taxa de faltas
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {absences.length > 0 ? (
                absences
                  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                  .slice(0, 10)
                  .map((apt) => (
                    <div
                      key={apt.id}
                      className="flex items-center justify-between p-4 bg-muted/30 rounded-lg"
                    >
                      <div>
                        <p className="font-medium text-foreground">{apt.patientName}</p>
                        <p className="text-sm text-muted-foreground">
                          {format(new Date(apt.date), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                        </p>
                      </div>
                      <Badge
                        variant="outline"
                        className={
                          apt.status === 'no-show'
                            ? 'text-warning bg-warning/10 border-warning/20'
                            : 'text-destructive bg-destructive/10 border-destructive/20'
                        }
                      >
                        {apt.status === 'no-show' ? 'No-show' : 'Cancelou'}
                      </Badge>
                    </div>
                  ))
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  Nenhuma falta registrada no período
                </div>
              )}
            </div>

            <div className="mt-6 p-4 bg-info/10 border border-info/30 rounded-lg">
              <p className="text-sm text-info">
                <strong>Política de faltas:</strong> Após 2 faltas sem aviso, o paciente recebe um
                lembrete sobre a política de cancelamento.
              </p>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
