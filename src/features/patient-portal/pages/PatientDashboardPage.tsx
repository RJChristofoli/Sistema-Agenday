'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Calendar, Clock, Video, ArrowRight } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { StatCard } from '@/components/ui/stat-card'
import { Button } from '@/components/ui/button'
import { StatusBadge } from '@/components/ui/status-badge'
import { useAuth } from '@/contexts/AuthContext'
import { agendaService } from '@/features/agenda/services/agendaService'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale/pt-BR'
import type { Appointment } from '@/types'

export function PatientDashboardPage() {
  const { user } = useAuth()
  const [upcomingAppointments, setUpcomingAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadAppointments()
  }, [])

  const loadAppointments = async () => {
    try {
      setLoading(true)
      const allAppointments = await agendaService.list()
      const today = new Date().toISOString().split('T')[0]
      
      // Filtrar apenas consultas futuras do paciente logado
      const upcoming = allAppointments
        .filter((apt) => {
          // Para paciente, filtrar por email ou por patientId se houver associação
          const isPatientAppointment = apt.patientName?.toLowerCase() === user?.name?.toLowerCase() ||
            apt.date >= today
          return isPatientAppointment && apt.status !== 'cancelled' && apt.status !== 'completed'
        })
        .sort((a, b) => {
          const dateA = new Date(`${a.date}T${a.time}`)
          const dateB = new Date(`${b.date}T${b.time}`)
          return dateA.getTime() - dateB.getTime()
        })
        .slice(0, 5)
      
      setUpcomingAppointments(upcoming)
    } catch (error) {
      console.error('Error loading appointments:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatDateTime = (date: string, time: string) => {
    try {
      const dateObj = new Date(`${date}T${time}`)
      return format(dateObj, "dd 'de' MMMM 'às' HH:mm", { locale: ptBR })
    } catch {
      return `${date} às ${time}`
    }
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
        title={`Olá, ${user?.name?.split(' ')[0] || 'Paciente'}!`}
        subtitle="Bem-vindo ao seu portal"
        action={
          <Link href="/portal-paciente/agendar">
            <Button className="btn-gradient gap-2">
              <Calendar className="h-4 w-4" />
              Agendar Consulta
            </Button>
          </Link>
        }
      />

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <StatCard
          title="Próximas Consultas"
          value={upcomingAppointments.length}
          icon={Calendar}
          variant="primary"
        />
        <Link href="/portal-paciente/consultas">
          <StatCard
            title="Minhas Consultas"
            value="Ver todas"
            icon={Clock}
            variant="default"
          />
        </Link>
        <Link href="/portal-paciente/recibos">
          <StatCard
            title="Meus Recibos"
            value="Ver todos"
            icon={Video}
            variant="success"
          />
        </Link>
      </div>

      {/* Próximas Consultas */}
      <div className="bg-card rounded-xl border border-border p-6 animate-fade-in-up">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-foreground">Próximas Consultas</h2>
          <Link href="/portal-paciente/consultas">
            <Button variant="ghost" size="sm" className="gap-2">
              Ver todas
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        {upcomingAppointments.length === 0 ? (
          <div className="text-center py-12">
            <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground mb-4">Nenhuma consulta agendada</p>
            <Link href="/portal-paciente/agendar">
              <Button className="btn-gradient">Agendar primeira consulta</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {upcomingAppointments.map((appointment) => (
              <div
                key={appointment.id}
                className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-accent/50 transition-colors card-hover"
              >
                <div className="flex items-center gap-4 flex-1">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                    {appointment.type === 'teleconsulta' ? (
                      <Video className="h-6 w-6 text-primary" />
                    ) : (
                      <Calendar className="h-6 w-6 text-primary" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-foreground">
                      {formatDateTime(appointment.date, appointment.time)}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {appointment.type === 'teleconsulta' ? 'Teleconsulta' : 'Consulta Presencial'}
                      {appointment.duration && ` • ${appointment.duration} minutos`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={appointment.status} />
                  {appointment.type === 'teleconsulta' && appointment.meetingLink && (
                    <Link href={appointment.meetingLink} target="_blank">
                      <Button variant="outline" size="sm" className="gap-2">
                        <Video className="h-4 w-4" />
                        Entrar
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
