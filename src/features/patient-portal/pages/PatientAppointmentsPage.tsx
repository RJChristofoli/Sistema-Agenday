'use client'

import { useState, useEffect, useMemo } from 'react'
import { Calendar, Clock, Video, MapPin, Filter } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { StatusBadge } from '@/components/ui/status-badge'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useAuth } from '@/contexts/AuthContext'
import { agendaService } from '@/features/agenda/services/agendaService'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale/pt-BR'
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

const statusLabels: Record<string, string> = {
  scheduled: 'Agendada',
  confirmed: 'Confirmada',
  completed: 'Concluída',
  cancelled: 'Cancelada',
  'no-show': 'Não compareceu',
}

function getPageNumbers(current: number, total: number): (number | 'ellipsis')[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1)
  }

  if (current <= 3) {
    return [1, 2, 3, 4, 'ellipsis', total]
  }

  if (current >= total - 2) {
    return [1, 'ellipsis', total - 3, total - 2, total - 1, total]
  }

  return [1, 'ellipsis', current - 1, current, current + 1, 'ellipsis', total]
}

export function PatientAppointmentsPage() {
  const { user } = useAuth()
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

  useEffect(() => {
    loadAppointments()
  }, [])

  useEffect(() => {
    setCurrentPage(1)
  }, [statusFilter])

  const loadAppointments = async () => {
    try {
      setLoading(true)
      const allAppointments = await agendaService.list()
      
      // Filtrar apenas consultas do paciente logado
      const patientAppointments = allAppointments.filter((apt) => {
        // Para paciente, filtrar por nome ou email
        return apt.patientName?.toLowerCase() === user?.name?.toLowerCase() ||
          apt.patientName?.toLowerCase() === user?.email?.toLowerCase()
      })
      
      setAppointments(patientAppointments)
    } catch (error) {
      console.error('Error loading appointments:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredAppointments = useMemo(() => {
    let filtered = [...appointments]

    if (statusFilter && statusFilter !== 'all') {
      filtered = filtered.filter((apt) => apt.status === statusFilter)
    }

    return filtered.sort((a, b) => {
      const dateA = new Date(`${a.date}T${a.time}`)
      const dateB = new Date(`${b.date}T${b.time}`)
      return dateB.getTime() - dateA.getTime()
    })
  }, [appointments, statusFilter])

  const totalPages = Math.max(1, Math.ceil(filteredAppointments.length / itemsPerPage))
  
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages)
    }
  }, [totalPages, currentPage])

  const paginatedAppointments = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage
    const end = start + itemsPerPage
    return filteredAppointments.slice(start, end)
  }, [filteredAppointments, currentPage, itemsPerPage])

  const formatDateTime = (date: string, time: string) => {
    try {
      const dateObj = new Date(`${date}T${time}`)
      return format(dateObj, "EEEE, dd 'de' MMMM 'às' HH:mm", { locale: ptBR })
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
        title="Minhas Consultas"
        subtitle="Visualize todas as suas consultas agendadas"
      />

      {/* Filtros */}
      <div className="mb-6 flex gap-4 items-end">
        <div className="flex-1 max-w-xs">
          <label className="text-sm font-medium text-foreground mb-2 block">Status</label>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Todos os status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os status</SelectItem>
              <SelectItem value="scheduled">Agendada</SelectItem>
              <SelectItem value="confirmed">Confirmada</SelectItem>
              <SelectItem value="completed">Concluída</SelectItem>
              <SelectItem value="cancelled">Cancelada</SelectItem>
              <SelectItem value="no-show">Não compareceu</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Lista de Consultas */}
      {paginatedAppointments.length === 0 ? (
        <div className="bg-card rounded-xl border border-border p-12 text-center">
          <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">Nenhuma consulta encontrada</p>
        </div>
      ) : (
        <>
          <div className="space-y-4 mb-6">
            {paginatedAppointments.map((appointment) => (
              <div
                key={appointment.id}
                className="bg-card rounded-xl border border-border p-6 hover:shadow-md transition-shadow card-hover animate-fade-in-up"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                      {appointment.type === 'teleconsulta' ? (
                        <Video className="h-6 w-6 text-primary" />
                      ) : (
                        <MapPin className="h-6 w-6 text-primary" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-foreground">
                          {formatDateTime(appointment.date, appointment.time)}
                        </h3>
                        <StatusBadge status={appointment.status} />
                      </div>
                      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          {appointment.duration} minutos
                        </span>
                        <span>
                          {appointment.type === 'teleconsulta' ? 'Teleconsulta' : 'Consulta Presencial'}
                        </span>
                        {appointment.value && (
                          <span>
                            R$ {appointment.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                          </span>
                        )}
                      </div>
                      {appointment.notes && (
                        <p className="mt-3 text-sm text-foreground">{appointment.notes}</p>
                      )}
                      {appointment.type === 'teleconsulta' && appointment.meetingLink && (
                        <div className="mt-4">
                          <a
                            href={appointment.meetingLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
                          >
                            <Video className="h-4 w-4" />
                            Link da consulta
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Paginação */}
          {totalPages > 1 && (
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                    className={currentPage === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                  />
                </PaginationItem>
                {getPageNumbers(currentPage, totalPages).map((page, index) => (
                  <PaginationItem key={index}>
                    {page === 'ellipsis' ? (
                      <PaginationEllipsis />
                    ) : (
                      <PaginationLink
                        onClick={() => setCurrentPage(page)}
                        isActive={currentPage === page}
                        className="cursor-pointer"
                      >
                        {page}
                      </PaginationLink>
                    )}
                  </PaginationItem>
                ))}
                <PaginationItem>
                  <PaginationNext
                    onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                    className={currentPage === totalPages ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          )}
        </>
      )}
    </div>
  )
}
