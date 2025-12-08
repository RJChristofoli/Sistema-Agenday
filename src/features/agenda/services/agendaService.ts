import { jsonServerClient } from '@/services/jsonServerClient'
import type { Appointment } from '@/types'

export interface CreateAppointmentData {
  patientId: string
  patientName: string
  date: string
  time: string
  duration: number
  status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled' | 'no-show'
  type: 'presencial' | 'teleconsulta'
  paymentStatus: 'pending' | 'paid' | 'partial'
  value: number
  notes?: string
  meetingLink?: string
}

export interface UpdateAppointmentData {
  date?: string
  time?: string
  status?: Appointment['status']
  notes?: string
  meetingLink?: string
}

export interface AppointmentStats {
  total: number
  completed: number
  cancelled: number
  noShow: number
  byDay: Record<string, number>
  byType: Record<string, number>
}

// Helper para obter userId atual
function getCurrentUserId(): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('userId')
}

// Helper para obter role atual
function getCurrentUserRole(): 'psicologo' | 'paciente' | null {
  if (typeof window === 'undefined') return null
  const userStr = localStorage.getItem('user')
  if (!userStr) return null
  try {
    const user = JSON.parse(userStr)
    return user.role
  } catch {
    return null
  }
}

// Helper para obter nome/email do usuário atual
function getCurrentUserName(): string | null {
  if (typeof window === 'undefined') return null
  const userStr = localStorage.getItem('user')
  if (!userStr) return null
  try {
    const user = JSON.parse(userStr)
    return user.name || user.email
  } catch {
    return null
  }
}

class AgendaService {
  private readonly endpoint = '/appointments'

  async list(): Promise<Appointment[]> {
    try {
      const allAppointments = await jsonServerClient.get<Appointment[]>(this.endpoint)
      const role = getCurrentUserRole()
      const userId = getCurrentUserId()
      const userName = getCurrentUserName()
      
      if (role === 'psicologo' && userId) {
        // Psicologo vê todas as consultas associadas a ele
        return allAppointments.filter((apt) => !apt.userId || apt.userId === userId)
      } else if (role === 'paciente' && userName) {
        // Paciente vê apenas suas próprias consultas (por nome ou email)
        return allAppointments.filter((apt) => {
          const patientNameLower = apt.patientName?.toLowerCase()
          const userNameLower = userName.toLowerCase()
          return patientNameLower === userNameLower
        })
      }
      
      return []
    } catch (error) {
      console.error('Error fetching appointments:', error)
      return []
    }
  }

  async getById(id: string): Promise<Appointment> {
    return jsonServerClient.get<Appointment>(`${this.endpoint}/${id}`)
  }

  async create(data: CreateAppointmentData): Promise<Appointment> {
    const userId = getCurrentUserId()
    const appointmentData = {
      ...data,
      userId: userId || undefined, // Associar ao usuário logado
    }
    return jsonServerClient.post<Appointment>(this.endpoint, appointmentData)
  }

  async update(id: string, data: UpdateAppointmentData): Promise<Appointment> {
    return jsonServerClient.patch<Appointment>(`${this.endpoint}/${id}`, data)
  }

  async delete(id: string): Promise<void> {
    return jsonServerClient.delete<void>(`${this.endpoint}/${id}`)
  }

  async getByDate(date: string): Promise<Appointment[]> {
    try {
      const appointments = await this.list()
      return appointments.filter((apt) => apt.date === date)
    } catch (error) {
      console.error('Error fetching appointments by date:', error)
      return []
    }
  }

  async getByPatient(patientId: string): Promise<Appointment[]> {
    try {
      const appointments = await this.list()
      return appointments.filter((apt) => apt.patientId === patientId)
    } catch (error) {
      console.error('Error fetching appointments by patient:', error)
      return []
    }
  }

  async getByStatus(status: Appointment['status']): Promise<Appointment[]> {
    try {
      const appointments = await this.list()
      return appointments.filter((apt) => apt.status === status)
    } catch (error) {
      console.error('Error fetching appointments by status:', error)
      return []
    }
  }

  async getByDateRange(startDate: string, endDate: string): Promise<Appointment[]> {
    try {
      const appointments = await this.list()
      return appointments.filter((appointment) => {
        const appointmentDate = new Date(appointment.date)
        const start = new Date(startDate)
        const end = new Date(endDate)
        return appointmentDate >= start && appointmentDate <= end
      })
    } catch (error) {
      console.error('Error fetching appointments by date range:', error)
      return []
    }
  }

  calculateStats(appointments: Appointment[]): AppointmentStats {
    const total = appointments.length
    const completed = appointments.filter((a) => a.status === 'completed').length
    const cancelled = appointments.filter((a) => a.status === 'cancelled').length
    const noShow = appointments.filter((a) => a.status === 'no-show').length

    const byDay: Record<string, number> = {}
    const byType: Record<string, number> = {}

    appointments.forEach((appointment) => {
      // Por dia da semana
      const date = new Date(appointment.date)
      const dayName = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'][date.getDay()]
      byDay[dayName] = (byDay[dayName] || 0) + 1

      // Por tipo
      byType[appointment.type] = (byType[appointment.type] || 0) + 1
    })

    return {
      total,
      completed,
      cancelled,
      noShow,
      byDay,
      byType,
    }
  }
}

export const agendaService = new AgendaService()
