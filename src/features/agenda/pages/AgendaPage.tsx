'use client'

import { useState, useEffect } from 'react'
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Plus, Video, Clock, MapPin, Edit, Trash2 } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { StatusBadge } from '@/components/ui/status-badge'
import { Button } from '@/components/ui/button'
import { patientsService } from '../../patients/services/patientsService'
import { agendaService } from '../services/agendaService'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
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
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { toast } from 'sonner'
import { useAgenda } from '../hooks/useAgenda'
import type { Patient, Appointment } from '@/types'

const weekDays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
const hours = Array.from({ length: 11 }, (_, i) => `${String(8 + i).padStart(2, '0')}:00`)

export function AgendaPage() {
  const {
    currentDate,
    view,
    setView,
    setCurrentDate,
    getWeekDates,
    getAppointmentsForDate,
    navigateDate,
    appointments,
    loading,
    refresh,
  } = useAgenda()
  const [patients, setPatients] = useState<Patient[]>([])
  const [isNewAppointmentOpen, setIsNewAppointmentOpen] = useState(false)
  const [isEditAppointmentOpen, setIsEditAppointmentOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null)
  const [appointmentToDelete, setAppointmentToDelete] = useState<Appointment | null>(null)
  
  // Form states
  const [appointmentForm, setAppointmentForm] = useState({
    patientId: '',
    date: '',
    time: '',
    duration: 60,
    type: 'presencial' as 'presencial' | 'teleconsulta',
    notes: '',
    value: 150,
  })

  useEffect(() => {
    loadPatients()
  }, [])

  const loadPatients = async () => {
    try {
      const data = await patientsService.list()
      setPatients(data)
    } catch (error) {
      console.error('Error loading patients:', error)
    }
  }

  const weekDates = getWeekDates()

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
  }

  const checkTimeConflict = (date: string, time: string, duration: number, excludeId?: string): boolean => {
    const appointmentsForDate = appointments.filter((apt) => apt.date === date && apt.id !== excludeId)
    
    const [newHour, newMinute] = time.split(':').map(Number)
    const newStartMinutes = newHour * 60 + newMinute
    const newEndMinutes = newStartMinutes + duration

    for (const apt of appointmentsForDate) {
      const [aptHour, aptMinute] = apt.time.split(':').map(Number)
      const aptStartMinutes = aptHour * 60 + aptMinute
      const aptEndMinutes = aptStartMinutes + apt.duration

      // Verifica sobreposição
      if (
        (newStartMinutes >= aptStartMinutes && newStartMinutes < aptEndMinutes) ||
        (newEndMinutes > aptStartMinutes && newEndMinutes <= aptEndMinutes) ||
        (newStartMinutes <= aptStartMinutes && newEndMinutes >= aptEndMinutes)
      ) {
        return true
      }
    }
    return false
  }

  const handleNewAppointment = async () => {
    try {
      if (!appointmentForm.patientId || !appointmentForm.date || !appointmentForm.time) {
        toast.error('Preencha todos os campos obrigatórios')
        return
      }

      // Validar conflito de horário
      if (checkTimeConflict(appointmentForm.date, appointmentForm.time, appointmentForm.duration)) {
        toast.error('Este horário já está ocupado. Por favor, escolha outro horário.')
        return
      }

      const patient = patients.find((p) => p.id === appointmentForm.patientId)
      if (!patient) {
        toast.error('Paciente não encontrado')
        return
      }

      await agendaService.create({
        patientId: appointmentForm.patientId,
        patientName: patient.name,
        date: appointmentForm.date,
        time: appointmentForm.time,
        duration: appointmentForm.duration,
        status: 'scheduled',
        type: appointmentForm.type,
        paymentStatus: 'pending',
        value: appointmentForm.value,
        notes: appointmentForm.notes,
      })

      toast.success('Consulta agendada com sucesso!')
      setIsNewAppointmentOpen(false)
      resetAppointmentForm()
      await refresh()
    } catch (error) {
      toast.error('Erro ao agendar consulta')
    }
  }

  const handleEditAppointment = (apt: Appointment) => {
    setSelectedAppointment(apt)
    setAppointmentForm({
      patientId: apt.patientId,
      date: apt.date,
      time: apt.time,
      duration: apt.duration,
      type: apt.type,
      notes: apt.notes || '',
      value: apt.value,
    })
    setIsEditAppointmentOpen(true)
  }

  const handleUpdateAppointment = async () => {
    if (!selectedAppointment) return

    try {
      // Validar conflito de horário (excluindo o próprio appointment)
      if (
        checkTimeConflict(
          appointmentForm.date,
          appointmentForm.time,
          appointmentForm.duration,
          selectedAppointment.id
        )
      ) {
        toast.error('Este horário já está ocupado. Por favor, escolha outro horário.')
        return
      }

      await agendaService.update(selectedAppointment.id, {
        date: appointmentForm.date,
        time: appointmentForm.time,
        notes: appointmentForm.notes,
      })

      toast.success('Consulta atualizada com sucesso!')
      setIsEditAppointmentOpen(false)
      setSelectedAppointment(null)
      resetAppointmentForm()
      await refresh()
    } catch (error) {
      toast.error('Erro ao atualizar consulta')
    }
  }

  const handleDeleteAppointment = async () => {
    if (!appointmentToDelete) return

    try {
      await agendaService.delete(appointmentToDelete.id)
      toast.success('Consulta excluída com sucesso!')
      setIsDeleteDialogOpen(false)
      setAppointmentToDelete(null)
      await refresh()
    } catch (error) {
      toast.error('Erro ao excluir consulta')
    }
  }

  const resetAppointmentForm = () => {
    setAppointmentForm({
      patientId: '',
      date: '',
      time: '',
      duration: 60,
      type: 'presencial',
      notes: '',
      value: 150,
    })
  }

  return (
    <div className="p-6 lg:p-8 h-screen flex flex-col">
      <PageHeader
        title="Agenda"
        subtitle="Gerencie suas consultas e horários"
        action={
          <Dialog open={isNewAppointmentOpen} onOpenChange={setIsNewAppointmentOpen}>
            <DialogTrigger asChild>
              <Button className="btn-gradient gap-2">
                <Plus className="h-4 w-4" />
                Nova Consulta
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Agendar Nova Consulta</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Paciente *</Label>
                  <Select
                    value={appointmentForm.patientId}
                    onValueChange={(value) =>
                      setAppointmentForm({ ...appointmentForm, patientId: value })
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
                      value={appointmentForm.date}
                      onChange={(e) =>
                        setAppointmentForm({ ...appointmentForm, date: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Horário *</Label>
                    <Input
                      type="time"
                      value={appointmentForm.time}
                      onChange={(e) =>
                        setAppointmentForm({ ...appointmentForm, time: e.target.value })
                      }
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Duração (minutos)</Label>
                    <Input
                      type="number"
                      value={appointmentForm.duration}
                      onChange={(e) =>
                        setAppointmentForm({
                          ...appointmentForm,
                          duration: parseInt(e.target.value) || 60,
                        })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Tipo *</Label>
                    <Select
                      value={appointmentForm.type}
                      onValueChange={(value) =>
                        setAppointmentForm({ ...appointmentForm, type: value as typeof appointmentForm.type })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="presencial">Presencial</SelectItem>
                        <SelectItem value="teleconsulta">Teleconsulta</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Valor (R$)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={appointmentForm.value}
                    onChange={(e) =>
                      setAppointmentForm({
                        ...appointmentForm,
                        value: parseFloat(e.target.value) || 150,
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Observações</Label>
                  <Textarea
                    placeholder="Observações sobre a consulta..."
                    value={appointmentForm.notes}
                    onChange={(e) =>
                      setAppointmentForm({ ...appointmentForm, notes: e.target.value })
                    }
                  />
                </div>
                <Button onClick={handleNewAppointment} className="w-full btn-gradient">
                  Agendar Consulta
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        }
      />

      {/* Calendar Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={() => navigateDate('prev')}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" onClick={() => navigateDate('next')}>
            <ChevronRight className="h-4 w-4" />
          </Button>
          <span className="text-lg font-medium text-foreground capitalize ml-2">{formatDate(currentDate)}</span>
        </div>

        <Tabs value={view} onValueChange={(v) => setView(v as typeof view)}>
          <TabsList>
            <TabsTrigger value="day">Dia</TabsTrigger>
            <TabsTrigger value="week">Semana</TabsTrigger>
            <TabsTrigger value="month">Mês</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Week View */}
      {view === 'week' && (
        <div className="flex-1 bg-card rounded-xl border border-border overflow-hidden animate-fade-in">
          {/* Week Header */}
          <div className="grid grid-cols-8 border-b border-border">
            <div className="p-3 text-center text-sm text-muted-foreground border-r border-border"></div>
            {weekDates.map((date, i) => {
              const isToday = date.toDateString() === new Date(2024, 11, 7).toDateString()
              return (
                <div
                  key={i}
                  className={`p-3 text-center border-r border-border last:border-r-0 ${isToday ? 'bg-primary/5' : ''}`}
                >
                  <p className="text-sm text-muted-foreground">{weekDays[i]}</p>
                  <p className={`text-lg font-semibold ${isToday ? 'text-primary' : 'text-foreground'}`}>
                    {date.getDate()}
                  </p>
                </div>
              )
            })}
          </div>

          {/* Time Grid */}
          <div className="overflow-y-auto" style={{ height: 'calc(100vh - 320px)' }}>
            {hours.map((hour) => (
              <div key={hour} className="grid grid-cols-8 border-b border-border/50">
                <div className="p-2 text-xs text-muted-foreground text-right pr-3 border-r border-border">
                  {hour}
                </div>
                {weekDates.map((date, i) => {
                  const appointments = getAppointmentsForDate(date).filter((a) => a.time === hour)
                  const isToday = date.toDateString() === new Date(2024, 11, 7).toDateString()

                  return (
                    <div
                      key={i}
                      className={`min-h-[60px] p-1 border-r border-border/50 last:border-r-0 ${isToday ? 'bg-primary/5' : ''}`}
                    >
                      {appointments.map((apt) => (
                        <div
                          key={apt.id}
                          className={`p-2 rounded-lg text-xs cursor-pointer transition-all hover:scale-[1.02] group relative ${
                            apt.type === 'teleconsulta'
                              ? 'bg-info/10 border border-info/30 text-info'
                              : 'bg-primary/10 border border-primary/30 text-primary'
                          }`}
                        >
                          <div className="flex items-center gap-1 font-medium">
                            {apt.type === 'teleconsulta' && <Video className="h-3 w-3" />}
                            {apt.patientName.split(' ')[0]}
                          </div>
                          <div className="flex items-center gap-1 mt-1 text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            {apt.duration}min
                          </div>
                          <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 flex gap-1 transition-opacity">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-5 w-5 p-0"
                              onClick={(e) => {
                                e.stopPropagation()
                                handleEditAppointment(apt)
                              }}
                            >
                              <Edit className="h-3 w-3" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-5 w-5 p-0 text-destructive hover:text-destructive"
                              onClick={(e) => {
                                e.stopPropagation()
                                setAppointmentToDelete(apt)
                                setIsDeleteDialogOpen(true)
                              }}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Day View */}
      {view === 'day' && (
        <div className="flex-1 bg-card rounded-xl border border-border p-6 overflow-y-auto animate-fade-in">
          <div className="space-y-4">
            {hours.map((hour) => {
              const dayAppointments = getAppointmentsForDate(currentDate).filter((a) => a.time === hour)
              return (
                <div key={hour} className="flex gap-4">
                  <div className="w-16 text-sm text-muted-foreground">{hour}</div>
                  <div className="flex-1">
                    {dayAppointments.length > 0 ? (
                      dayAppointments.map((apt) => (
                        <div
                          key={apt.id}
                          className="p-4 rounded-xl bg-muted/30 border border-border hover:border-primary/30 transition-colors cursor-pointer"
                        >
                          <div className="flex items-start justify-between">
                            <div>
                              <h4 className="font-medium text-foreground">{apt.patientName}</h4>
                              <div className="flex items-center gap-3 mt-2 text-sm text-muted-foreground">
                                <span className="flex items-center gap-1">
                                  <Clock className="h-4 w-4" />
                                  {apt.duration} min
                                </span>
                                <span className="flex items-center gap-1">
                                  {apt.type === 'teleconsulta' ? (
                                    <>
                                      <Video className="h-4 w-4" />
                                      Teleconsulta
                                    </>
                                  ) : (
                                    <>
                                      <MapPin className="h-4 w-4" />
                                      Presencial
                                    </>
                                  )}
                                </span>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <StatusBadge status={apt.status} />
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleEditAppointment(apt)}
                                className="h-8 w-8 p-0"
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setAppointmentToDelete(apt)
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
                      <div className="h-12 border-b border-border/30" />
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Month View Placeholder */}
      {view === 'month' && (
        <div className="flex-1 bg-card rounded-xl border border-border p-6 animate-fade-in">
          <div className="grid grid-cols-7 gap-2">
            {weekDays.map((day) => (
              <div key={day} className="text-center text-sm font-medium text-muted-foreground py-2">
                {day}
              </div>
            ))}
            {Array.from({ length: 35 }, (_, i) => {
              const day = i - 5
              const isCurrentMonth = day > 0 && day <= 31
              const hasAppointment = [5, 6, 7, 8, 12, 15, 20].includes(day)
              const isToday = day === 7

              return (
                <div
                  key={i}
                  className={`aspect-square p-2 rounded-lg text-center cursor-pointer transition-colors ${
                    isCurrentMonth
                      ? isToday
                        ? 'bg-primary text-primary-foreground'
                        : 'hover:bg-muted'
                      : 'text-muted-foreground/30'
                  }`}
                >
                  <span className="text-sm">{isCurrentMonth ? day : ''}</span>
                  {hasAppointment && isCurrentMonth && (
                    <div
                      className={`w-1.5 h-1.5 rounded-full mx-auto mt-1 ${isToday ? 'bg-primary-foreground' : 'bg-primary'}`}
                    />
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Edit Appointment Dialog */}
      <Dialog open={isEditAppointmentOpen} onOpenChange={setIsEditAppointmentOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Editar Consulta</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Data *</Label>
                <Input
                  type="date"
                  value={appointmentForm.date}
                  onChange={(e) =>
                    setAppointmentForm({ ...appointmentForm, date: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Horário *</Label>
                <Input
                  type="time"
                  value={appointmentForm.time}
                  onChange={(e) =>
                    setAppointmentForm({ ...appointmentForm, time: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Duração (minutos)</Label>
                <Input
                  type="number"
                  value={appointmentForm.duration}
                  onChange={(e) =>
                    setAppointmentForm({
                      ...appointmentForm,
                      duration: parseInt(e.target.value) || 60,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Tipo *</Label>
                <Select
                  value={appointmentForm.type}
                  onValueChange={(value) =>
                    setAppointmentForm({ ...appointmentForm, type: value as typeof appointmentForm.type })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="presencial">Presencial</SelectItem>
                    <SelectItem value="teleconsulta">Teleconsulta</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Observações</Label>
              <Textarea
                placeholder="Observações sobre a consulta..."
                value={appointmentForm.notes}
                onChange={(e) =>
                  setAppointmentForm({ ...appointmentForm, notes: e.target.value })
                }
              />
            </div>
            <Button onClick={handleUpdateAppointment} className="w-full btn-gradient">
              Atualizar Consulta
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
              Tem certeza que deseja excluir esta consulta? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteAppointment}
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

