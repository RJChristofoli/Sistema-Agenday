import { api } from '@/services/api'
import type { Appointment } from '@/types'

export interface CreateAppointmentData {
  patientId: string
  date: string
  time: string
  duration: number
  type: 'presencial' | 'teleconsulta'
  notes?: string
}

export const agendaService = {
  async list(date?: string): Promise<Appointment[]> {
    return api.get('/appointments', date ? { params: { date } } : undefined)
  },

  async create(data: CreateAppointmentData): Promise<Appointment> {
    return api.post('/appointments', data)
  },

  async update(id: string, data: Partial<CreateAppointmentData>): Promise<Appointment> {
    return api.put(`/appointments/${id}`, data)
  },

  async delete(id: string): Promise<void> {
    return api.delete(`/appointments/${id}`)
  },

  async confirm(id: string): Promise<Appointment> {
    return api.post(`/appointments/${id}/confirm`)
  },

  async cancel(id: string, reason?: string): Promise<Appointment> {
    return api.post(`/appointments/${id}/cancel`, { reason })
  },
}

