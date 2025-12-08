'use client'

import { useState, useEffect, useMemo } from 'react'
import { Video, ExternalLink, Copy, Clock, Calendar, Settings, Plus, Check } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { StatusBadge } from '@/components/ui/status-badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { toast } from 'sonner'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { teleconsultationService } from '../services/teleconsultationService'
import type { Appointment } from '@/types'
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationEllipsis,
} from '@/components/ui/pagination'

export function TeleconsultationPage() {
  const [isConfigOpen, setIsConfigOpen] = useState(false)
  const [copiedLink, setCopiedLink] = useState<string | null>(null)
  const [todayTeleconsultas, setTodayTeleconsultas] = useState<Appointment[]>([])
  const [upcomingTeleconsultas, setUpcomingTeleconsultas] = useState<Appointment[]>([])
  const [completedTeleconsultas, setCompletedTeleconsultas] = useState<Appointment[]>([])
  const [monthlyStats, setMonthlyStats] = useState({ total: 0, completed: 0, thisMonth: 0 })
  const [config, setConfig] = useState({
    defaultPlatform: 'google-meet' as 'google-meet' | 'zoom' | 'teams',
    autoGenerateLink: true,
    sendLinkByEmail: true,
    reminder15MinBefore: true,
  })
  const [loading, setLoading] = useState(true)
  const [historyPage, setHistoryPage] = useState(1)
  const historyItemsPerPage = 10

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true)
        const [today, upcoming, completed, stats, configData] = await Promise.all([
          teleconsultationService.getTodayTeleconsultations(),
          teleconsultationService.getUpcomingTeleconsultations(),
          teleconsultationService.getCompletedTeleconsultations(),
          teleconsultationService.getMonthlyStats(),
          teleconsultationService.getConfig(),
        ])

        setTodayTeleconsultas(today)
        setUpcomingTeleconsultas(upcoming)
        setCompletedTeleconsultas(completed)
        setMonthlyStats(stats)
        if (configData) {
          setConfig({
            defaultPlatform: configData.defaultPlatform,
            autoGenerateLink: configData.autoGenerateLink,
            sendLinkByEmail: configData.sendLinkByEmail,
            reminder15MinBefore: configData.reminder15MinBefore,
          })
        }
      } catch (error) {
        console.error('Error loading teleconsultation data:', error)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  const copyToClipboard = (link: string, id: string) => {
    navigator.clipboard.writeText(link)
    setCopiedLink(id)
    toast.success('Link copiado para a área de transferência!')
    setTimeout(() => setCopiedLink(null), 2000)
  }

  const handleSaveConfig = async () => {
    try {
      await teleconsultationService.updateConfig(config)
      toast.success('Configurações salvas com sucesso!')
      setIsConfigOpen(false)
    } catch (error) {
      toast.error('Erro ao salvar configurações')
      console.error(error)
    }
  }

  const generateNewLink = async () => {
    toast.success('Funcionalidade de gerar link será implementada em breve!')
  }

  const paginatedHistory = useMemo(() => {
    const startIndex = (historyPage - 1) * historyItemsPerPage
    const endIndex = startIndex + historyItemsPerPage
    return completedTeleconsultas.slice(startIndex, endIndex)
  }, [completedTeleconsultas, historyPage, historyItemsPerPage])

  const historyTotalPages = useMemo(() => {
    const total = completedTeleconsultas.length
    return Math.max(1, Math.ceil(total / historyItemsPerPage))
  }, [completedTeleconsultas.length, historyItemsPerPage])

  // Garantir que historyPage não exceda historyTotalPages
  useEffect(() => {
    if (historyPage > historyTotalPages && historyTotalPages > 0) {
      setHistoryPage(historyTotalPages)
    }
  }, [historyTotalPages, historyPage])

  const getPageNumbers = (current: number, total: number) => {
    const delta = 2 // Número de páginas a mostrar de cada lado da página atual
    const range = []
    const rangeWithDots = []

    for (let i = 1; i <= total; i++) {
      if (i === 1 || i === total || (i >= current - delta && i <= current + delta)) {
        range.push(i)
      }
    }

    let l: number | null = null
    for (const i of range) {
      if (l) {
        if (i - l === 2) {
          rangeWithDots.push(l + 1)
        } else if (i - l !== 1) {
          rangeWithDots.push('ellipsis')
        }
      }
      rangeWithDots.push(i)
      l = i
    }

    return rangeWithDots
  }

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
        title="Teleconsulta"
        subtitle="Gerencie suas sessões online"
        action={
          <div className="flex gap-2">
            <Dialog open={isConfigOpen} onOpenChange={setIsConfigOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" className="gap-2">
                  <Settings className="h-4 w-4" />
                  Configurações
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Configurações de Teleconsulta</DialogTitle>
                </DialogHeader>
                <div className="space-y-6 py-4">
                  <div className="space-y-2">
                    <Label>Plataforma padrão</Label>
                    <Select
                      value={config.defaultPlatform}
                      onValueChange={(value) =>
                        setConfig({ ...config, defaultPlatform: value as 'google-meet' | 'zoom' | 'teams' })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="google-meet">Google Meet</SelectItem>
                        <SelectItem value="zoom">Zoom</SelectItem>
                        <SelectItem value="teams">Microsoft Teams</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Gerar link automaticamente</Label>
                      <p className="text-sm text-muted-foreground">Criar link ao agendar teleconsulta</p>
                    </div>
                    <Switch
                      checked={config.autoGenerateLink}
                      onCheckedChange={(checked) => setConfig({ ...config, autoGenerateLink: checked })}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Enviar link por e-mail</Label>
                      <p className="text-sm text-muted-foreground">Notificar paciente com o link</p>
                    </div>
                    <Switch
                      checked={config.sendLinkByEmail}
                      onCheckedChange={(checked) => setConfig({ ...config, sendLinkByEmail: checked })}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Lembrete 15 min antes</Label>
                      <p className="text-sm text-muted-foreground">Enviar lembrete antes da sessão</p>
                    </div>
                    <Switch
                      checked={config.reminder15MinBefore}
                      onCheckedChange={(checked) => setConfig({ ...config, reminder15MinBefore: checked })}
                    />
                  </div>

                  <Button className="w-full btn-gradient" onClick={handleSaveConfig}>
                    Salvar Configurações
                  </Button>
                </div>
              </DialogContent>
            </Dialog>

            <Button className="btn-gradient gap-2" onClick={generateNewLink}>
              <Plus className="h-4 w-4" />
              Nova Teleconsulta
            </Button>
          </div>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-primary/10">
              <Video className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{todayTeleconsultas.length}</p>
              <p className="text-sm text-muted-foreground">Hoje</p>
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-info/10">
              <Calendar className="h-5 w-5 text-info" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{upcomingTeleconsultas.length}</p>
              <p className="text-sm text-muted-foreground">Próximos dias</p>
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-success/10">
              <Check className="h-5 w-5 text-success" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{monthlyStats.thisMonth}</p>
              <p className="text-sm text-muted-foreground">Realizadas no mês</p>
            </div>
          </div>
        </div>
      </div>

      <Tabs defaultValue="today" className="space-y-6">
        <TabsList>
          <TabsTrigger value="today">Hoje ({todayTeleconsultas.length})</TabsTrigger>
          <TabsTrigger value="upcoming">Próximas ({upcomingTeleconsultas.length})</TabsTrigger>
          <TabsTrigger value="history">Histórico</TabsTrigger>
        </TabsList>

        <TabsContent value="today" className="space-y-4 animate-fade-in">
          {todayTeleconsultas.length > 0 ? (
            todayTeleconsultas.map((apt, index) => (
              <div
                key={apt.id}
                className="bg-card rounded-xl border border-border p-5 card-hover animate-fade-in-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-info/10 flex items-center justify-center">
                      <Video className="h-6 w-6 text-info" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground">{apt.patientName}</h3>
                      <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          {apt.time} - {apt.duration} min
                        </span>
                        <StatusBadge status={apt.status} />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {apt.meetingLink && (
                      <>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => copyToClipboard(apt.meetingLink!, apt.id)}
                        >
                          {copiedLink === apt.id ? (
                            <Check className="h-4 w-4 text-success" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </Button>
                        <a href={apt.meetingLink} target="_blank" rel="noopener noreferrer">
                          <Button className="btn-gradient gap-2">
                            <ExternalLink className="h-4 w-4" />
                            Iniciar Sessão
                          </Button>
                        </a>
                      </>
                    )}
                  </div>
                </div>

                {apt.meetingLink && (
                  <div className="mt-4 p-3 bg-muted/30 rounded-lg">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">Link:</span>
                      <code className="text-xs text-foreground bg-muted px-2 py-1 rounded flex-1 truncate">
                        {apt.meetingLink}
                      </code>
                    </div>
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="text-center py-12 bg-card rounded-xl border border-border">
              <Video className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
              <p className="text-muted-foreground">Nenhuma teleconsulta agendada para hoje</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="upcoming" className="space-y-4 animate-fade-in">
          {upcomingTeleconsultas.map((apt, index) => (
            <div
              key={apt.id}
              className="bg-card rounded-xl border border-border p-5 animate-slide-up"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-info/10 flex items-center justify-center">
                    <Video className="h-6 w-6 text-info" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{apt.patientName}</h3>
                    <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        {new Date(apt.date).toLocaleDateString('pt-BR')}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {apt.time}
                      </span>
                    </div>
                  </div>
                </div>

                <StatusBadge status={apt.status} />
              </div>
            </div>
          ))}
        </TabsContent>

        <TabsContent value="history" className="animate-fade-in">
          <div className="bg-card rounded-xl border border-border p-6">
            <div className="space-y-4">
              {paginatedHistory.length > 0 ? (
                paginatedHistory.map((apt) => (
                  <div key={apt.id} className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                        <Video className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{apt.patientName}</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(apt.date).toLocaleDateString('pt-BR')} às {apt.time} • {apt.duration} min
                        </p>
                      </div>
                    </div>
                    <StatusBadge status="completed" />
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Video className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>Nenhuma teleconsulta realizada ainda</p>
                </div>
              )}
            </div>
            
            {/* Pagination for History */}
            {historyTotalPages > 1 && (
              <div className="mt-6 flex justify-center">
                <Pagination>
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious
                        href="#"
                        onClick={(e) => {
                          e.preventDefault()
                          if (historyPage > 1) setHistoryPage(historyPage - 1)
                        }}
                        className={historyPage === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                      />
                    </PaginationItem>
                    {getPageNumbers(historyPage, historyTotalPages).map((page, index) => {
                      if (page === 'ellipsis') {
                        return (
                          <PaginationItem key={`ellipsis-${index}`}>
                            <PaginationEllipsis />
                          </PaginationItem>
                        )
                      }
                      return (
                        <PaginationItem key={page}>
                          <PaginationLink
                            href="#"
                            onClick={(e) => {
                              e.preventDefault()
                              setHistoryPage(page as number)
                            }}
                            isActive={historyPage === page}
                            className="cursor-pointer"
                          >
                            {page}
                          </PaginationLink>
                        </PaginationItem>
                      )
                    })}
                    <PaginationItem>
                      <PaginationNext
                        href="#"
                        onClick={(e) => {
                          e.preventDefault()
                          if (historyPage < historyTotalPages) setHistoryPage(historyPage + 1)
                        }}
                        className={historyPage === historyTotalPages ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
