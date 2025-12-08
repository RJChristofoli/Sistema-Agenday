import { jsonServerClient } from '@/services/jsonServerClient'
import { agendaService } from '@/features/agenda/services/agendaService'
import { financialService } from '@/features/financial/services/financialService'
import type { Appointment, Payment, Patient, Notification } from '@/types'

export interface DashboardStats {
  todayAppointments: number
  activePatients: number
  monthlyRevenue: number
  attendanceRate: number
}

class DashboardService {
  async getStats(): Promise<DashboardStats> {
    try {
      const today = new Date().toISOString().split('T')[0]
      
      // Buscar dados necessários
      const [appointments, payments, patients, notifications] = await Promise.all([
        agendaService.list(),
        financialService.list(),
        jsonServerClient.get<Patient[]>('/patients'),
        jsonServerClient.get<Notification[]>('/notifications'),
      ])

      // Consultas de hoje
      const todayAppointments = appointments.filter((apt) => apt.date === today)

      // Pacientes ativos
      const activePatients = patients.filter((p) => p.status === 'active').length

      // Receita do mês atual
      const currentMonth = new Date().getMonth()
      const currentYear = new Date().getFullYear()
      const monthlyPayments = payments.filter((payment) => {
        const paymentDate = new Date(payment.date)
        return (
          paymentDate.getMonth() === currentMonth &&
          paymentDate.getFullYear() === currentYear &&
          payment.status === 'completed'
        )
      })
      const monthlyRevenue = monthlyPayments.reduce((sum, p) => sum + p.amount, 0)

      // Taxa de presença (consultas completadas vs agendadas no mês)
      const monthlyAppointments = appointments.filter((apt) => {
        const aptDate = new Date(apt.date)
        return aptDate.getMonth() === currentMonth && aptDate.getFullYear() === currentYear
      })
      const completedAppointments = monthlyAppointments.filter((apt) => apt.status === 'completed').length
      const attendanceRate =
        monthlyAppointments.length > 0
          ? Math.round((completedAppointments / monthlyAppointments.length) * 100)
          : 0

      return {
        todayAppointments: todayAppointments.length,
        activePatients,
        monthlyRevenue,
        attendanceRate,
      }
    } catch (error) {
      console.error('Error fetching dashboard stats:', error)
      return {
        todayAppointments: 0,
        activePatients: 0,
        monthlyRevenue: 0,
        attendanceRate: 0,
      }
    }
  }

  async getTodayAppointments(): Promise<Appointment[]> {
    try {
      const today = new Date().toISOString().split('T')[0]
      return await agendaService.getByDate(today)
    } catch (error) {
      console.error('Error fetching today appointments:', error)
      return []
    }
  }

  async getPendingPayments(): Promise<number> {
    try {
      const appointments = await agendaService.list()
      return appointments.filter((apt) => apt.paymentStatus === 'pending').length
    } catch (error) {
      console.error('Error fetching pending payments:', error)
      return 0
    }
  }

  async getNoShows(): Promise<number> {
    try {
      const appointments = await agendaService.list()
      return appointments.filter((apt) => apt.status === 'no-show').length
    } catch (error) {
      console.error('Error fetching no shows:', error)
      return 0
    }
  }

  async getUnreadNotifications(): Promise<Notification[]> {
    try {
      const notifications = await jsonServerClient.get<Notification[]>('/notifications')
      return notifications.filter((n) => !n.read)
    } catch (error) {
      console.error('Error fetching unread notifications:', error)
      return []
    }
  }
}

export const dashboardService = new DashboardService()

