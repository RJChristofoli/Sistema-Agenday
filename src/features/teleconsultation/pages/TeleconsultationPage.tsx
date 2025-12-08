'use client'

import { useState, useEffect, useMemo } from 'react'
import { Video, ExternalLink, Copy, Clock, Calendar, Settings, Plus, Check, Edit, Trash2 } from 'lucide-react'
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
import { agendaService } from '@/features/agenda/services/agendaService'
import { patientsService } from '@/features/patients/services/patientsService'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import type { Appointment, Patient } from '@/types'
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
  const [upcomingPage, setUpcomingPage] = useState(1)
  const historyItemsPerPage = 10
  const upcomingItemsPerPage = 10
  const [isNewTeleconsultationOpen, setIsNewTeleconsultationOpen] = useState(false)
  const [isEditTeleconsultationOpen, setIsEditTeleconsultationOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [selectedTeleconsultation, setSelectedTeleconsultation] = useState<Appointment | null>(null)
  const [teleconsultationToDelete, setTeleconsultationToDelete] = useState<Appointment | null>(null)
  const [patients, setPatients] = useState<Patient[]>([])
  
  // Form states
  const [teleconsultationForm, setTeleconsultationForm] = useState({
    patientId: '',
    date: '',
    time: '',
    duration: 60,
    notes: '',
  })

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true)
        const [today, upcoming, completed, stats, configData, patientsData] = await Promise.all([
          teleconsultationService.getTodayTeleconsultations(),
          teleconsultationService.getUpcomingTeleconsultations(),
          teleconsultationService.getCompletedTeleconsultations(),
          teleconsultationService.getMonthlyStats(),
          teleconsultationService.getConfig(),
          patientsService.list(),
        ])

        setTodayTeleconsultas(today)
        setUpcomingTeleconsultas(upcoming)
        setCompletedTeleconsultas(completed)
        setMonthlyStats(stats)
        setPatients(patientsData)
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

  const reloadData = async () => {
    try {
      const [today, upcoming, completed, stats] = await Promise.all([
        teleconsultationService.getTodayTeleconsultations(),
        teleconsultationService.getUpcomingTeleconsultations(),
        teleconsultationService.getCompletedTeleconsultations(),
        teleconsultationService.getMonthlyStats(),
      ])
      setTodayTeleconsultas(today)
      setUpcomingTeleconsultas(upcoming)
      setCompletedTeleconsultas(completed)
      setMonthlyStats(stats)
    } catch (error) {
      console.error('Error reloading data:', error)
    }
  }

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

  const handleNewTeleconsultation = async () => {
    try {
      const patient = patients.find((p) => p.id === teleconsultationForm.patientId)
      if (!patient) {
        toast.error('Selecione um paciente')
        return
      }

      if (!teleconsultationForm.date || !teleconsultationForm.time) {
        toast.error('Preencha data e horário')
        return
      }

      // Criar o appointment primeiro
      const newAppointment = await agendaService.create({
        patientId: teleconsultationForm.patientId,
        patientName: patient.name,
        date: teleconsultationForm.date,
        time: teleconsultationForm.time,
        duration: teleconsultationForm.duration,
        status: 'scheduled',
        type: 'teleconsulta',
        paymentStatus: 'pending',
        value: 150, // Valor padrão
        notes: teleconsultationForm.notes,
      })

      // Gerar link após criar o appointment (o generateMeetingLink já atualiza o appointment)
      if (config.autoGenerateLink && newAppointment.id) {
        try {
          await teleconsultationService.generateMeetingLink(newAppointment.id)
        } catch (linkError) {
          console.error('Erro ao gerar link:', linkError)
          // Não falhar a criação se o link não puder ser gerado
        }
      }

      toast.success('Teleconsulta agendada com sucesso!')
      setIsNewTeleconsultationOpen(false)
      resetTeleconsultationForm()
      await reloadData()
    } catch (error) {
      console.error('Erro ao agendar teleconsulta:', error)
      toast.error('Erro ao agendar teleconsulta')
    }
  }

  const handleEditTeleconsultation = (apt: Appointment) => {
    setSelectedTeleconsultation(apt)
    setTeleconsultationForm({
      patientId: apt.patientId,
      date: apt.date,
      time: apt.time,
      duration: apt.duration,
      notes: apt.notes || '',
    })
    setIsEditTeleconsultationOpen(true)
  }

  const handleUpdateTeleconsultation = async () => {
    if (!selectedTeleconsultation) return

    try {
      await agendaService.update(selectedTeleconsultation.id, {
        date: teleconsultationForm.date,
        time: teleconsultationForm.time,
        notes: teleconsultationForm.notes,
      })
      toast.success('Teleconsulta atualizada com sucesso!')
      setIsEditTeleconsultationOpen(false)
      setSelectedTeleconsultation(null)
      resetTeleconsultationForm()
      await reloadData()
    } catch (error) {
      toast.error('Erro ao atualizar teleconsulta')
    }
  }

  const handleDeleteTeleconsultation = async () => {
    if (!teleconsultationToDelete) return

    try {
      await agendaService.delete(teleconsultationToDelete.id)
      toast.success('Teleconsulta excluída com sucesso!')
      setIsDeleteDialogOpen(false)
      setTeleconsultationToDelete(null)
      await reloadData()
    } catch (error) {
      toast.error('Erro ao excluir teleconsulta')
    }
  }

  const resetTeleconsultationForm = () => {
    setTeleconsultationForm({
      patientId: '',
      date: '',
      time: '',
      duration: 60,
      notes: '',
    })
  }

  const generateNewLink = async () => {
    setIsNewTeleconsultationOpen(true)
  }

  const paginatedHistory = useMemo(() => {
    const startIndex = (historyPage - 1) * historyItemsPerPage
    const endIndex = startIndex + historyItemsPerPage
    return completedTeleconsultas.slice(startIndex, endIndex)
  }, [completedTeleconsultas, historyPage, historyItemsPerPage])

  const paginatedUpcoming = useMemo(() => {
    const startIndex = (upcomingPage - 1) * upcomingItemsPerPage
    const endIndex = startIndex + upcomingItemsPerPage
    return upcomingTeleconsultas.slice(startIndex, endIndex)
  }, [upcomingTeleconsultas, upcomingPage, upcomingItemsPerPage])

  const historyTotalPages = useMemo(() => {
    const total = completedTeleconsultas.length
    return Math.max(1, Math.ceil(total / historyItemsPerPage))
  }, [completedTeleconsultas.length, historyItemsPerPage])

  const upcomingTotalPages = useMemo(() => {
    const total = upcomingTeleconsultas.length
    return Math.max(1, Math.ceil(total / upcomingItemsPerPage))
  }, [upcomingTeleconsultas.length, upcomingItemsPerPage])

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

            <Dialog open={isNewTeleconsultationOpen} onOpenChange={setIsNewTeleconsultationOpen}>
              <DialogTrigger asChild>
                <Button className="btn-gradient gap-2" onClick={generateNewLink}>
                  <Plus className="h-4 w-4" />
                  Nova Teleconsulta
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Agendar Nova Teleconsulta</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>Paciente *</Label>
                    <Select
                      value={teleconsultationForm.patientId}
                      onValueChange={(value) =>
                        setTeleconsultationForm({ ...teleconsultationForm, patientId: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione um paciente" />
                      </SelectTrigger>
                      <SelectContent>
                        {patients.map((p) => (
                          <SelectItem key={p.id} value={p.id}>
                            {p.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Data *</Label>
                      <Input
                        type="date"
                        value={teleconsultationForm.date}
                        onChange={(e) =>
                          setTeleconsultationForm({ ...teleconsultationForm, date: e.target.value })
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Horário *</Label>
                      <Input
                        type="time"
                        value={teleconsultationForm.time}
                        onChange={(e) =>
                          setTeleconsultationForm({ ...teleconsultationForm, time: e.target.value })
                        }
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Duração (minutos)</Label>
                    <Input
                      type="number"
                      value={teleconsultationForm.duration}
                      onChange={(e) =>
                        setTeleconsultationForm({
                          ...teleconsultationForm,
                          duration: parseInt(e.target.value) || 60,
                        })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Observações</Label>
                    <Textarea
                      placeholder="Observações sobre a teleconsulta..."
                      value={teleconsultationForm.notes}
                      onChange={(e) =>
                        setTeleconsultationForm({ ...teleconsultationForm, notes: e.target.value })
                      }
                    />
                  </div>
                  <Button onClick={handleNewTeleconsultation} className="w-full btn-gradient">
                    Agendar Teleconsulta
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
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
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEditTeleconsultation(apt)}
                        className="h-8 w-8 p-0"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setTeleconsultationToDelete(apt)
                          setIsDeleteDialogOpen(true)
                        }}
                        className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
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
          {paginatedUpcoming.length > 0 ? (
            paginatedUpcoming.map((apt, index) => (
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

                <div className="flex gap-2">
                  <StatusBadge status={apt.status} />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleEditTeleconsultation(apt)}
                    className="h-8 w-8 p-0"
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setTeleconsultationToDelete(apt)
                      setIsDeleteDialogOpen(true)
                    }}
                    className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))
          ) : (
            <div className="text-center py-12 bg-card rounded-xl border border-border">
              <Video className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
              <p className="text-muted-foreground">Nenhuma teleconsulta agendada para os próximos dias</p>
            </div>
          )}

          {/* Pagination for Upcoming */}
          {upcomingTotalPages > 1 && (
            <div className="mt-6 flex justify-center">
              <Pagination>
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious
                      href="#"
                      onClick={(e) => {
                        e.preventDefault()
                        if (upcomingPage > 1) setUpcomingPage(upcomingPage - 1)
                      }}
                      className={upcomingPage === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                    />
                  </PaginationItem>
                  {getPageNumbers(upcomingPage, upcomingTotalPages).map((page, index) => {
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
                            setUpcomingPage(page as number)
                          }}
                          isActive={upcomingPage === page}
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
                        if (upcomingPage < upcomingTotalPages) setUpcomingPage(upcomingPage + 1)
                      }}
                      className={upcomingPage === upcomingTotalPages ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          )}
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
                    <div className="flex gap-2">
                      <StatusBadge status="completed" />
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEditTeleconsultation(apt)}
                        className="h-8 w-8 p-0"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setTeleconsultationToDelete(apt)
                          setIsDeleteDialogOpen(true)
                        }}
                        className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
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

      {/* Edit Teleconsultation Dialog */}
      <Dialog open={isEditTeleconsultationOpen} onOpenChange={setIsEditTeleconsultationOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Editar Teleconsulta</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Data *</Label>
                <Input
                  type="date"
                  value={teleconsultationForm.date}
                  onChange={(e) =>
                    setTeleconsultationForm({ ...teleconsultationForm, date: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Horário *</Label>
                <Input
                  type="time"
                  value={teleconsultationForm.time}
                  onChange={(e) =>
                    setTeleconsultationForm({ ...teleconsultationForm, time: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Duração (minutos)</Label>
              <Input
                type="number"
                value={teleconsultationForm.duration}
                onChange={(e) =>
                  setTeleconsultationForm({
                    ...teleconsultationForm,
                    duration: parseInt(e.target.value) || 60,
                  })
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Observações</Label>
              <Textarea
                placeholder="Observações sobre a teleconsulta..."
                value={teleconsultationForm.notes}
                onChange={(e) =>
                  setTeleconsultationForm({ ...teleconsultationForm, notes: e.target.value })
                }
              />
            </div>
            <Button onClick={handleUpdateTeleconsultation} className="w-full btn-gradient">
              Atualizar Teleconsulta
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir esta teleconsulta? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteTeleconsultation}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
