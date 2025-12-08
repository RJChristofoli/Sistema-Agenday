'use client'

import { useState, useEffect } from 'react'
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Plus, Video, Clock, MapPin } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { StatusBadge } from '@/components/ui/status-badge'
import { Button } from '@/components/ui/button'
import { patientsService } from '../../patients/services/patientsService'
import { agendaService } from '../services/agendaService'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { toast } from 'sonner'
import { useAgenda } from '../hooks/useAgenda'
import type { Patient } from '@/types'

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

  const handleNewAppointment = async () => {
    try {
      // Aqui você implementaria a lógica de criação usando createAppointment
      toast.success('Consulta agendada com sucesso!')
      setIsNewAppointmentOpen(false)
      await refresh()
    } catch (error) {
      toast.error('Erro ao agendar consulta')
    }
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
                  <Label>Paciente</Label>
                  <Select>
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
                    <Label>Data</Label>
                    <Input type="date" defaultValue="2024-12-07" />
                  </div>
                  <div className="space-y-2">
                    <Label>Horário</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Horário" />
                      </SelectTrigger>
                      <SelectContent>
                        {hours.map((h) => (
                          <SelectItem key={h} value={h}>
                            {h}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Tipo</Label>
                  <Select defaultValue="presencial">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="presencial">Presencial</SelectItem>
                      <SelectItem value="teleconsulta">Teleconsulta</SelectItem>
                    </SelectContent>
                  </Select>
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
                          className={`p-2 rounded-lg text-xs cursor-pointer transition-all hover:scale-[1.02] ${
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
                            <StatusBadge status={apt.status} />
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
    </div>
  )
}

