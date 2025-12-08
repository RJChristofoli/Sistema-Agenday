import { api } from '@/services/api'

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

export const reportsService = {
  async getReportData(period: string): Promise<ReportData> {
    return api.get('/reports', { params: { period } })
  },

  async exportReport(options: ExportOptions): Promise<Blob> {
    return api.get('/reports/export', {
      params: options,
      responseType: 'blob',
    })
  },
}

