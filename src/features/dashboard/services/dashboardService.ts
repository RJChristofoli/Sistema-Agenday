import { api } from '@/services/api'

export interface DashboardStats {
  todayAppointments: number
  activePatients: number
  monthlyRevenue: number
  attendanceRate: number
}

export const dashboardService = {
  async getStats(): Promise<DashboardStats> {
    return api.get('/dashboard/stats')
  },

  async getTodayAppointments() {
    return api.get('/dashboard/appointments/today')
  },
}

