'use client'

import { useEffect, useState } from 'react'
import { dashboardService } from '../services/dashboardService'
import { settingsService } from '@/features/settings/services/settingsService'
import type { Appointment, Notification, Professional } from '@/types'

export function useDashboard() {
  const [professional, setProfessional] = useState<Professional | null>(null)
  const [todayAppointments, setTodayAppointments] = useState<Appointment[]>([])
  const [pendingPayments, setPendingPayments] = useState(0)
  const [noShows, setNoShows] = useState(0)
  const [unreadNotifications, setUnreadNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true)
        const [prof, appointments, pending, noShowsCount, notifications] = await Promise.all([
          settingsService.getProfessional(),
          dashboardService.getTodayAppointments(),
          dashboardService.getPendingPayments(),
          dashboardService.getNoShows(),
          dashboardService.getUnreadNotifications(),
        ])

        setProfessional(prof)
        setTodayAppointments(appointments)
        setPendingPayments(pending)
        setNoShows(noShowsCount)
        setUnreadNotifications(notifications)
      } catch (error) {
        console.error('Error loading dashboard data:', error)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  return {
    professional,
    todayAppointments,
    pendingPayments,
    noShows,
    unreadNotifications,
    loading,
  }
}

