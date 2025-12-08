'use client'

import { useState, useEffect } from 'react'
import { User, Calendar, Shield, Bell, Camera, Plus, Trash2, Save } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { settingsService } from '../services/settingsService'
import { dayNames } from '@/data/mockData'
import { toast } from 'sonner'
import type { Professional, ScheduleConfig, Settings } from '@/types'

export function SettingsPage() {
  const [professional, setProfessional] = useState<Professional | null>(null)
  const [scheduleConfig, setScheduleConfig] = useState<ScheduleConfig[]>([])
  const [settings, setSettings] = useState<Settings | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true)
        const [prof, schedule, settingsData] = await Promise.all([
          settingsService.getProfessional(),
          settingsService.getScheduleConfig(),
          settingsService.getSettings(),
        ])

        setProfessional(prof)
        setScheduleConfig(schedule)
        setSettings(settingsData)
      } catch (error) {
        console.error('Error loading settings data:', error)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  const handleSaveProfile = async () => {
    if (!professional) return
    try {
      await settingsService.updateProfessional(professional)
      toast.success('Perfil atualizado com sucesso!')
    } catch (error) {
      toast.error('Erro ao atualizar perfil')
      console.error(error)
    }
  }

  const handleSaveSchedule = async () => {
    try {
      await settingsService.updateScheduleConfig(scheduleConfig)
      toast.success('Horários salvos com sucesso!')
    } catch (error) {
      toast.error('Erro ao salvar horários')
      console.error(error)
    }
  }

  const handleSavePolicies = async () => {
    if (!settings) return
    try {
      await settingsService.updateSettings(settings)
      toast.success('Políticas salvas com sucesso!')
    } catch (error) {
      toast.error('Erro ao salvar políticas')
      console.error(error)
    }
  }

  const handleSaveNotifications = async () => {
    if (!settings) return
    try {
      await settingsService.updateSettings(settings)
      toast.success('Preferências de notificação salvas com sucesso!')
    } catch (error) {
      toast.error('Erro ao salvar preferências')
      console.error(error)
    }
  }

  const toggleDay = (dayIndex: number) => {
    setScheduleConfig((prev) =>
      prev.map((config) =>
        config.dayOfWeek === dayIndex ? { ...config, enabled: !config.enabled } : config,
      ),
    )
  }

  if (loading || !professional || !settings) {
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
      <PageHeader title="Configurações" subtitle="Gerencie seu perfil e preferências" />

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="flex-wrap h-auto">
          <TabsTrigger value="profile" className="gap-2">
            <User className="h-4 w-4" />
            Perfil
          </TabsTrigger>
          <TabsTrigger value="schedule" className="gap-2">
            <Calendar className="h-4 w-4" />
            Agenda
          </TabsTrigger>
          <TabsTrigger value="policies" className="gap-2">
            <Shield className="h-4 w-4" />
            Políticas
          </TabsTrigger>
          <TabsTrigger value="notifications" className="gap-2">
            <Bell className="h-4 w-4" />
            Notificações
          </TabsTrigger>
        </TabsList>

        {/* Profile Tab */}
        <TabsContent value="profile" className="animate-fade-in">
          <div className="bg-card rounded-xl border border-border p-6">
            <h3 className="font-semibold text-foreground mb-6">Informações Pessoais</h3>

            <div className="flex flex-col sm:flex-row gap-6 mb-6">
              <div className="flex flex-col items-center gap-3">
                <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="text-3xl font-bold text-primary">
                    {professional.name
                      .split(' ')
                      .map((n) => n[0])
                      .slice(0, 2)
                      .join('')}
                  </span>
                </div>
                <Button variant="outline" size="sm" className="gap-2">
                  <Camera className="h-4 w-4" />
                  Alterar foto
                </Button>
              </div>

              <div className="flex-1 grid gap-4 sm:grid-cols-2">
                <div className="space-y-2 sm:col-span-2">
                  <Label>Nome completo</Label>
                  <Input
                    value={professional.name}
                    onChange={(e) => setProfessional({ ...professional, name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>E-mail</Label>
                  <Input
                    type="email"
                    value={professional.email}
                    onChange={(e) => setProfessional({ ...professional, email: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Telefone</Label>
                  <Input
                    value={professional.phone}
                    onChange={(e) => setProfessional({ ...professional, phone: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>CRP</Label>
                  <Input
                    value={professional.crp}
                    onChange={(e) => setProfessional({ ...professional, crp: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>UF</Label>
                  <Select
                    value={professional.uf}
                    onValueChange={(value) => setProfessional({ ...professional, uf: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {['SP', 'RJ', 'MG', 'RS', 'PR'].map((uf) => (
                        <SelectItem key={uf} value={uf}>
                          {uf}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Especialidades</Label>
                <div className="flex flex-wrap gap-2">
                  {professional.specialties.map((spec, i) => (
                    <span
                      key={i}
                      className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm flex items-center gap-2"
                    >
                      {spec}
                      <button
                        className="hover:text-destructive"
                        onClick={() => {
                          setProfessional({
                            ...professional,
                            specialties: professional.specialties.filter((_, idx) => idx !== i),
                          })
                        }}
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-full"
                    onClick={() => {
                      const newSpec = prompt('Digite a nova especialidade:')
                      if (newSpec) {
                        setProfessional({
                          ...professional,
                          specialties: [...professional.specialties, newSpec],
                        })
                      }
                    }}
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Adicionar
                  </Button>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Valor da sessão (R$)</Label>
                  <Input
                    type="number"
                    value={professional.sessionValue}
                    onChange={(e) =>
                      setProfessional({ ...professional, sessionValue: Number(e.target.value) })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Duração da sessão (minutos)</Label>
                  <Select
                    value={String(professional.sessionDuration)}
                    onValueChange={(value) =>
                      setProfessional({ ...professional, sessionDuration: Number(value) })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[30, 45, 50, 60, 90].map((d) => (
                        <SelectItem key={d} value={String(d)}>
                          {d} minutos
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <Button onClick={handleSaveProfile} className="mt-6 btn-gradient gap-2">
              <Save className="h-4 w-4" />
              Salvar Alterações
            </Button>
          </div>
        </TabsContent>

        {/* Schedule Tab */}
        <TabsContent value="schedule" className="animate-fade-in">
          <div className="bg-card rounded-xl border border-border p-6">
            <h3 className="font-semibold text-foreground mb-6">Horários de Atendimento</h3>

            <div className="space-y-4">
              {scheduleConfig.map((config) => (
                <div
                  key={config.dayOfWeek}
                  className={`p-4 rounded-lg border transition-colors ${
                    config.enabled
                      ? 'border-primary/30 bg-primary/5'
                      : 'border-border bg-muted/30'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <Switch checked={config.enabled} onCheckedChange={() => toggleDay(config.dayOfWeek)} />
                      <span
                        className={`font-medium ${config.enabled ? 'text-foreground' : 'text-muted-foreground'}`}
                      >
                        {dayNames[config.dayOfWeek]}
                      </span>
                    </div>

                    {config.enabled && (
                      <div className="flex items-center gap-2">
                        <Input
                          type="time"
                          value={config.startTime}
                          onChange={(e) => {
                            setScheduleConfig((prev) =>
                              prev.map((c) =>
                                c.dayOfWeek === config.dayOfWeek
                                  ? { ...c, startTime: e.target.value }
                                  : c,
                              ),
                            )
                          }}
                          className="w-28"
                        />
                        <span className="text-muted-foreground">às</span>
                        <Input
                          type="time"
                          value={config.endTime}
                          onChange={(e) => {
                            setScheduleConfig((prev) =>
                              prev.map((c) =>
                                c.dayOfWeek === config.dayOfWeek ? { ...c, endTime: e.target.value } : c,
                              ),
                            )
                          }}
                          className="w-28"
                        />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 p-4 bg-muted/30 rounded-lg">
              <h4 className="font-medium text-foreground mb-4">Bloqueios e Feriados</h4>
              <Button variant="outline" className="gap-2">
                <Plus className="h-4 w-4" />
                Adicionar Bloqueio
              </Button>
            </div>

            <Button onClick={handleSaveSchedule} className="mt-6 btn-gradient gap-2">
              <Save className="h-4 w-4" />
              Salvar Horários
            </Button>
          </div>
        </TabsContent>

        {/* Policies Tab */}
        <TabsContent value="policies" className="animate-fade-in">
          <div className="bg-card rounded-xl border border-border p-6">
            <h3 className="font-semibold text-foreground mb-6">Políticas de Agendamento</h3>

            <div className="space-y-6">
              <div className="space-y-4">
                <h4 className="font-medium text-foreground">Cancelamento</h4>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Antecedência mínima para cancelar</Label>
                    <Select
                      value={String(settings.cancellationMinHours)}
                      onValueChange={(value) =>
                        setSettings({ ...settings, cancellationMinHours: Number(value) })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="12">12 horas</SelectItem>
                        <SelectItem value="24">24 horas</SelectItem>
                        <SelectItem value="48">48 horas</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Taxa de cancelamento tardio</Label>
                    <Select
                      value={String(settings.cancellationLateFee)}
                      onValueChange={(value) =>
                        setSettings({ ...settings, cancellationLateFee: Number(value) })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="0">Sem cobrança</SelectItem>
                        <SelectItem value="50">50% do valor</SelectItem>
                        <SelectItem value="100">Valor integral</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-medium text-foreground">Faltas (No-show)</h4>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Cobrança por falta</Label>
                    <Select
                      value={String(settings.noShowFee)}
                      onValueChange={(value) => setSettings({ ...settings, noShowFee: Number(value) })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="0">Sem cobrança</SelectItem>
                        <SelectItem value="50">50% do valor</SelectItem>
                        <SelectItem value="100">Valor integral</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Aviso após quantas faltas</Label>
                    <Select
                      value={String(settings.noShowWarningAfter)}
                      onValueChange={(value) =>
                        setSettings({ ...settings, noShowWarningAfter: Number(value) })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">1 falta</SelectItem>
                        <SelectItem value="2">2 faltas</SelectItem>
                        <SelectItem value="3">3 faltas</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Mensagem de política (exibida ao paciente)</Label>
                <Textarea
                  value={settings.policyMessage}
                  onChange={(e) => setSettings({ ...settings, policyMessage: e.target.value })}
                  className="min-h-[100px]"
                />
              </div>
            </div>

            <Button onClick={handleSavePolicies} className="mt-6 btn-gradient gap-2">
              <Save className="h-4 w-4" />
              Salvar Políticas
            </Button>
          </div>
        </TabsContent>

        {/* Notifications Tab */}
        <TabsContent value="notifications" className="animate-fade-in">
          <div className="bg-card rounded-xl border border-border p-6">
            <h3 className="font-semibold text-foreground mb-6">Preferências de Notificação</h3>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                <div>
                  <p className="font-medium text-foreground">Novos agendamentos</p>
                  <p className="text-sm text-muted-foreground">Receber alerta quando um paciente agendar</p>
                </div>
                <Switch
                  checked={settings.notifyNewAppointments}
                  onCheckedChange={(checked) =>
                    setSettings({ ...settings, notifyNewAppointments: checked })
                  }
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                <div>
                  <p className="font-medium text-foreground">Cancelamentos</p>
                  <p className="text-sm text-muted-foreground">Receber alerta quando um paciente cancelar</p>
                </div>
                <Switch
                  checked={settings.notifyCancellations}
                  onCheckedChange={(checked) => setSettings({ ...settings, notifyCancellations: checked })}
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                <div>
                  <p className="font-medium text-foreground">Pagamentos</p>
                  <p className="text-sm text-muted-foreground">Receber alerta de pagamentos recebidos</p>
                </div>
                <Switch
                  checked={settings.notifyPayments}
                  onCheckedChange={(checked) => setSettings({ ...settings, notifyPayments: checked })}
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                <div>
                  <p className="font-medium text-foreground">Resumo diário</p>
                  <p className="text-sm text-muted-foreground">Receber resumo da agenda no início do dia</p>
                </div>
                <Switch
                  checked={settings.notifyDailySummary}
                  onCheckedChange={(checked) => setSettings({ ...settings, notifyDailySummary: checked })}
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                <div>
                  <p className="font-medium text-foreground">Notificações por e-mail</p>
                  <p className="text-sm text-muted-foreground">Também enviar notificações por e-mail</p>
                </div>
                <Switch
                  checked={settings.notifyByEmail}
                  onCheckedChange={(checked) => setSettings({ ...settings, notifyByEmail: checked })}
                />
              </div>
            </div>

            <Button onClick={handleSaveNotifications} className="mt-6 btn-gradient gap-2">
              <Save className="h-4 w-4" />
              Salvar Preferências
            </Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
