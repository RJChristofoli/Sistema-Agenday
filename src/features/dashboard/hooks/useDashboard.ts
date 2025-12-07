'use client'

import { useMemo } from 'react'
import { mockAppointments, mockProfessional, mockNotifications } from '@/data/mockData'

export function useDashboard() {
  const today = new Date().toISOString().split('T')[0]
  const todayAppointments = useMemo(
    () => mockAppointments.filter((a) => a.date === today),
    [today],
  )
  const pendingPayments = useMemo(
    () => mockAppointments.filter((a) => a.paymentStatus === 'pending').length,
    [],
  )
  const noShows = useMemo(() => mockAppointments.filter((a) => a.status === 'no-show').length, [])
  const unreadNotifications = useMemo(() => mockNotifications.filter((n) => !n.read), [])

  return {
    professional: mockProfessional,
    todayAppointments,
    pendingPayments,
    noShows,
    unreadNotifications,
  }
}

