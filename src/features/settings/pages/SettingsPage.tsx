'use client'

import { useState } from 'react'
import { User, Calendar, Shield, Bell, Camera, Plus, Trash2, Save } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { mockProfessional, mockScheduleConfig, dayNames } from '@/data/mockData'
import { toast } from 'sonner'

export function SettingsPage() {
  const [scheduleConfig, setScheduleConfig] = useState(mockScheduleConfig)

  const handleSave = () => {
    toast.success('Configurações salvas com sucesso!')
  }

  const toggleDay = (dayIndex: number) => {
    setScheduleConfig((prev) =>
      prev.map((config) =>
        config.dayOfWeek === dayIndex ? { ...config, enabled: !config.enabled } : config,
      ),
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
                    {mockProfessional.name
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
                  <Input defaultValue={mockProfessional.name} />
                </div>
                <div className="space-y-2">
                  <Label>E-mail</Label>
                  <Input type="email" defaultValue={mockProfessional.email} />
                </div>
                <div className="space-y-2">
                  <Label>Telefone</Label>
                  <Input defaultValue={mockProfessional.phone} />
                </div>
                <div className="space-y-2">
                  <Label>CRP</Label>
                  <Input defaultValue={mockProfessional.crp} />
                </div>
                <div className="space-y-2">
                  <Label>UF</Label>
                  <Select defaultValue={mockProfessional.uf}>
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
                  {mockProfessional.specialties.map((spec, i) => (
                    <span
                      key={i}
                      className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm flex items-center gap-2"
                    >
                      {spec}
                      <button className="hover:text-destructive">
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                  <Button variant="outline" size="sm" className="rounded-full">
                    <Plus className="h-4 w-4 mr-1" />
                    Adicionar
                  </Button>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Valor da sessão (R$)</Label>
                  <Input type="number" defaultValue={mockProfessional.sessionValue} />
                </div>
                <div className="space-y-2">
                  <Label>Duração da sessão (minutos)</Label>
                  <Select defaultValue={String(mockProfessional.sessionDuration)}>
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

            <Button onClick={handleSave} className="mt-6 btn-gradient gap-2">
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
                        <Input type="time" defaultValue={config.startTime} className="w-28" />
                        <span className="text-muted-foreground">às</span>
                        <Input type="time" defaultValue={config.endTime} className="w-28" />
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

            <Button onClick={handleSave} className="mt-6 btn-gradient gap-2">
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
                    <Select defaultValue="24">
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
                    <Select defaultValue="50">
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
                    <Select defaultValue="100">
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
                    <Select defaultValue="2">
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
                  defaultValue="Cancelamentos devem ser feitos com no mínimo 24h de antecedência. Faltas sem aviso prévio estão sujeitas a cobrança integral."
                  className="min-h-[100px]"
                />
              </div>
            </div>

            <Button onClick={handleSave} className="mt-6 btn-gradient gap-2">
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
                <Switch defaultChecked />
              </div>

              <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                <div>
                  <p className="font-medium text-foreground">Cancelamentos</p>
                  <p className="text-sm text-muted-foreground">Receber alerta quando um paciente cancelar</p>
                </div>
                <Switch defaultChecked />
              </div>

              <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                <div>
                  <p className="font-medium text-foreground">Pagamentos</p>
                  <p className="text-sm text-muted-foreground">Receber alerta de pagamentos recebidos</p>
                </div>
                <Switch defaultChecked />
              </div>

              <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                <div>
                  <p className="font-medium text-foreground">Resumo diário</p>
                  <p className="text-sm text-muted-foreground">Receber resumo da agenda no início do dia</p>
                </div>
                <Switch />
              </div>

              <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                <div>
                  <p className="font-medium text-foreground">Notificações por e-mail</p>
                  <p className="text-sm text-muted-foreground">Também enviar notificações por e-mail</p>
                </div>
                <Switch defaultChecked />
              </div>
            </div>

            <Button onClick={handleSave} className="mt-6 btn-gradient gap-2">
              <Save className="h-4 w-4" />
              Salvar Preferências
            </Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
