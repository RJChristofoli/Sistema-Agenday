'use client'

import { useState, useEffect, useMemo } from 'react'
import { agendaService } from '../../agenda/services/agendaService'
import { financialService, type PaymentStats } from '../../financial/services/financialService'
import { patientsService, type PatientStats } from '../../patients/services/patientsService'
import type { Appointment, Payment, Patient } from '@/types'

export type AppointmentStats = ReturnType<typeof agendaService.calculateStats>

export function useReports() {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [payments, setPayments] = useState<Payment[]>([])
  const [patients, setPatients] = useState<Patient[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [period, setPeriod] = useState<'week' | 'month' | 'quarter' | 'year'>('month')

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      setError(null)
      const [appointmentsData, paymentsData, patientsData] = await Promise.all([
        agendaService.list(),
        financialService.list(),
        patientsService.list(),
      ])
      setAppointments(appointmentsData)
      setPayments(paymentsData)
      setPatients(patientsData)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar dados')
      console.error('Error loading reports data:', err)
    } finally {
      setLoading(false)
    }
  }

  const periodDates = useMemo((): { start: string; end: string } => {
    const now = new Date()
    const start = new Date()
    const end = new Date()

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

    return {
      start: start.toISOString().split('T')[0],
      end: end.toISOString().split('T')[0],
    }
  }, [period])

  const filteredAppointments = useMemo(() => {
    return appointments.filter((appointment) => {
      const appointmentDate = new Date(appointment.date)
      const start = new Date(periodDates.start)
      const end = new Date(periodDates.end)
      return appointmentDate >= start && appointmentDate <= end
    })
  }, [appointments, periodDates])

  const filteredPayments = useMemo(() => {
    return payments.filter((payment) => {
      const paymentDate = new Date(payment.date)
      const start = new Date(periodDates.start)
      const end = new Date(periodDates.end)
      return paymentDate >= start && paymentDate <= end
    })
  }, [payments, periodDates])

  const appointmentStats: AppointmentStats = useMemo(() => {
    return agendaService.calculateStats(filteredAppointments)
  }, [filteredAppointments])

  const paymentStats: PaymentStats = useMemo(() => {
    return financialService.calculateStats(filteredPayments)
  }, [filteredPayments])

  const patientStats: PatientStats = useMemo(() => {
    return patientsService.calculateStats(patients)
  }, [patients])

  // Estatísticas resumidas
  const summaryStats = useMemo(() => {
    const completedAppointments = filteredAppointments.filter((a) => a.status === 'completed').length
    const noShowCount = filteredAppointments.filter((a) => a.status === 'no-show').length
    const cancelledCount = filteredAppointments.filter((a) => a.status === 'cancelled').length
    const totalAppointments = filteredAppointments.length
    const absenceRate = totalAppointments > 0 ? ((noShowCount + cancelledCount) / totalAppointments) * 100 : 0

    const totalRevenue = paymentStats.total
    const newPatients = patients.filter((p) => {
      const createdDate = new Date(p.createdAt)
      return createdDate >= new Date(periodDates.start)
    }).length

    return {
      completedAppointments,
      absenceRate: Math.round(absenceRate * 10) / 10,
      totalRevenue,
      newPatients,
    }
  }, [filteredAppointments, paymentStats, patients, periodDates])

  return {
    appointments: filteredAppointments,
    payments: filteredPayments,
    patients,
    loading,
    error,
    period,
    setPeriod,
    appointmentStats,
    paymentStats,
    patientStats,
    summaryStats,
    refresh: loadData,
  }
}
