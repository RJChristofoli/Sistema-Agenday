'use client'

import { useState } from 'react'
import { BarChart3, Calendar, Users, DollarSign, UserX, Download, TrendingDown } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { StatCard } from '@/components/ui/stat-card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { toast } from 'sonner'

export function ReportsPage() {
  const [period, setPeriod] = useState('month')

  const handleExport = (format: string) => {
    toast.success(`Relatório exportado em ${format.toUpperCase()}!`)
  }

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        title="Relatórios"
        subtitle="Análises e métricas do consultório"
        action={
          <div className="flex gap-2">
            <Select value={period} onValueChange={setPeriod}>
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
          value="24"
          icon={Calendar}
          variant="primary"
          trend={{ value: 15, label: 'vs período anterior' }}
        />
        <StatCard
          title="Taxa de Faltas"
          value="6%"
          icon={UserX}
          variant="warning"
          trend={{ value: -2, label: 'vs período anterior' }}
        />
        <StatCard
          title="Receita Total"
          value="R$ 4.800"
          icon={DollarSign}
          variant="success"
          trend={{ value: 12, label: 'vs período anterior' }}
        />
        <StatCard
          title="Novos Pacientes"
          value="5"
          icon={Users}
          trend={{ value: 25, label: 'vs período anterior' }}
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
                {['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map((day, i) => {
                  const heights = [60, 80, 75, 90, 70, 30]
                  return (
                    <div key={day} className="flex-1 flex flex-col items-center gap-2">
                      <div
                        className="w-full bg-primary/20 rounded-t-lg transition-all hover:bg-primary/30"
                        style={{ height: `${heights[i]}%` }}
                      >
                        <div
                          className="w-full bg-primary rounded-t-lg transition-all"
                          style={{ height: `${heights[i] * 0.7}%` }}
                        />
                      </div>
                      <span className="text-xs text-muted-foreground">{day}</span>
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
              <h3 className="font-semibold text-foreground mb-6">Resumo do Dia - Hoje</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                  <span className="text-muted-foreground">Total de consultas</span>
                  <span className="font-semibold text-foreground">4</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                  <span className="text-muted-foreground">Presenciais</span>
                  <span className="font-semibold text-foreground">2</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                  <span className="text-muted-foreground">Teleconsultas</span>
                  <span className="font-semibold text-foreground">2</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-success/10 rounded-lg">
                  <span className="text-muted-foreground">Receita esperada</span>
                  <span className="font-semibold text-success">R$ 800,00</span>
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
              <div className="h-64 flex items-end justify-between gap-2">
                {['Set', 'Out', 'Nov', 'Dez'].map((month, i) => {
                  const values = [3600, 4200, 4400, 4800]
                  const maxValue = Math.max(...values)
                  return (
                    <div key={month} className="flex-1 flex flex-col items-center gap-2">
                      <div
                        className="w-full bg-success rounded-t-lg transition-all hover:bg-success/80"
                        style={{ height: `${(values[i] / maxValue) * 100}%` }}
                      />
                      <span className="text-xs text-muted-foreground">{month}</span>
                      <span className="text-xs font-medium text-foreground">
                        R$ {(values[i] / 1000).toFixed(1)}k
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Payment Methods */}
            <div className="bg-card rounded-xl border border-border p-6">
              <h3 className="font-semibold text-foreground mb-6">Formas de Pagamento</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm text-muted-foreground">PIX</span>
                    <span className="text-sm font-medium text-foreground">65%</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-primary rounded-full" style={{ width: '65%' }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Cartão</span>
                    <span className="text-sm font-medium text-foreground">25%</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-info rounded-full" style={{ width: '25%' }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Dinheiro</span>
                    <span className="text-sm font-medium text-foreground">10%</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-warning rounded-full" style={{ width: '10%' }} />
                  </div>
                </div>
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
                      strokeDasharray="200"
                      strokeDashoffset="50"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-bold text-foreground">32</span>
                    <span className="text-sm text-muted-foreground">Pacientes</span>
                  </div>
                </div>
              </div>
              <div className="flex justify-center gap-6 mt-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-success" />
                  <span className="text-sm text-muted-foreground">Ativos (28)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-muted" />
                  <span className="text-sm text-muted-foreground">Inativos (4)</span>
                </div>
              </div>
            </div>

            <div className="bg-card rounded-xl border border-border p-6">
              <h3 className="font-semibold text-foreground mb-6">Novos Pacientes por Mês</h3>
              <div className="h-64 flex items-end justify-between gap-4">
                {['Set', 'Out', 'Nov', 'Dez'].map((month, i) => {
                  const values = [3, 4, 2, 5]
                  const maxValue = Math.max(...values)
                  return (
                    <div key={month} className="flex-1 flex flex-col items-center gap-2">
                      <span className="text-lg font-semibold text-foreground">{values[i]}</span>
                      <div
                        className="w-full bg-primary rounded-t-lg transition-all hover:bg-primary/80"
                        style={{ height: `${(values[i] / maxValue) * 150}px` }}
                      />
                      <span className="text-xs text-muted-foreground">{month}</span>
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
                <p className="text-2xl font-bold text-foreground">6%</p>
                <p className="text-sm text-success flex items-center gap-1 justify-end">
                  <TrendingDown className="h-4 w-4" />
                  -2% vs mês anterior
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                <div>
                  <p className="font-medium text-foreground">Roberto Almeida</p>
                  <p className="text-sm text-muted-foreground">05/12/2024 às 10:00</p>
                </div>
                <span className="text-sm text-warning bg-warning/10 px-2 py-1 rounded">No-show</span>
              </div>
              <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                <div>
                  <p className="font-medium text-foreground">Carla Mendes</p>
                  <p className="text-sm text-muted-foreground">28/11/2024 às 14:00</p>
                </div>
                <span className="text-sm text-destructive bg-destructive/10 px-2 py-1 rounded">
                  Cancelou
                </span>
              </div>
            </div>

            <div className="mt-6 p-4 bg-info/10 border border-info/30 rounded-lg">
              <p className="text-sm text-info">
                <strong>Política de faltas:</strong> Após 2 faltas sem aviso, o paciente recebe um lembrete sobre a
                política de cancelamento.
              </p>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
