import { agendaService } from '../../agenda/services/agendaService'
import { financialService } from '../../financial/services/financialService'
import { patientsService } from '../../patients/services/patientsService'
import type { Appointment, Payment, Patient } from '@/types'

export interface ReportData {
  appointments: number
  revenue: number
  newPatients: number
  absenceRate: number
}

export interface ExportOptions {
  format: 'pdf' | 'excel' | 'csv'
  period: 'week' | 'month' | 'quarter' | 'year'
}

export interface PatientStats {
  total: number
  active: number
  inactive: number
  byMonth: Array<{ month: string; count: number }>
}

class ReportsService {
  async getPatients(): Promise<Patient[]> {
    return patientsService.list()
  }

  async getAppointments(): Promise<Appointment[]> {
    return agendaService.list()
  }

  async getPayments(): Promise<Payment[]> {
    return financialService.list()
  }

  async getAppointmentStats(): Promise<ReturnType<typeof agendaService.calculateStats>> {
    const appointments = await this.getAppointments()
    return agendaService.calculateStats(appointments)
  }

  async getPaymentStats(): Promise<ReturnType<typeof financialService.calculateStats>> {
    const payments = await this.getPayments()
    return financialService.calculateStats(payments)
  }

  async getPatientStats(): Promise<PatientStats> {
    const patients = await this.getPatients()
    return patientsService.calculateStats(patients)
  }

  async getReportData(period: 'week' | 'month' | 'quarter' | 'year'): Promise<ReportData> {
    const [appointments, payments, patients] = await Promise.all([
      this.getAppointments(),
      this.getPayments(),
      this.getPatients(),
    ])

    // Filtrar por período
    const now = new Date()
    const start = new Date()
    switch (period) {
      case 'week':
        start.setDate(now.getDate() - 7)
        break
      case 'month':
        start.setMonth(now.getMonth() - 1)
        break
      case 'quarter':
        start.setMonth(now.getMonth() - 3)
        break
      case 'year':
        start.setFullYear(now.getFullYear() - 1)
        break
    }

    const filteredAppointments = appointments.filter((apt) => {
      const aptDate = new Date(apt.date)
      return aptDate >= start
    })

    const filteredPayments = payments.filter((payment) => {
      const paymentDate = new Date(payment.date)
      return paymentDate >= start && payment.status === 'completed'
    })

    const newPatients = patients.filter((p) => {
      const createdDate = new Date(p.createdAt)
      return createdDate >= start
    })

    const completedAppointments = filteredAppointments.filter((a) => a.status === 'completed').length
    const noShowCount = filteredAppointments.filter((a) => a.status === 'no-show').length
    const cancelledCount = filteredAppointments.filter((a) => a.status === 'cancelled').length
    const totalAppointments = filteredAppointments.length
    const absenceRate = totalAppointments > 0 ? ((noShowCount + cancelledCount) / totalAppointments) * 100 : 0

    const revenue = filteredPayments.reduce((sum, p) => sum + p.amount, 0)

    return {
      appointments: completedAppointments,
      revenue,
      newPatients: newPatients.length,
      absenceRate: Math.round(absenceRate * 10) / 10,
    }
  }

  async exportReport(options: ExportOptions): Promise<Blob> {
    // Implementar exportação
    throw new Error('Export not implemented yet')
  }
}

export const reportsService = new ReportsService()
