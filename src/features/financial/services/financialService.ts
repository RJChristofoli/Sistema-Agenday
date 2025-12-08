import { jsonServerClient } from '@/services/jsonServerClient'
import type { Payment } from '@/types'

export interface CreatePaymentData {
  patientId: string
  patientName: string
  appointmentId?: string
  amount: number
  method: 'pix' | 'card' | 'cash' | 'transfer'
  status: 'pending' | 'completed' | 'cancelled'
  date: string
  receiptGenerated?: boolean
}

export interface UpdatePaymentData {
  amount?: number
  method?: 'pix' | 'card' | 'cash' | 'transfer'
  status?: 'pending' | 'completed' | 'cancelled'
  receiptGenerated?: boolean
}

export interface PaymentStats {
  total: number
  byMethod: Record<string, { count: number; amount: number; percentage: number }>
  byStatus: Record<string, { count: number; amount: number }>
  monthly: Array<{ month: string; amount: number; count: number }>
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

class FinancialService {
  private readonly endpoint = '/payments'

  async list(): Promise<Payment[]> {
    try {
      const allPayments = await jsonServerClient.get<Payment[]>(this.endpoint)
      const role = getCurrentUserRole()
      const userId = getCurrentUserId()
      const userName = getCurrentUserName()
      
      if (role === 'psicologo' && userId) {
        // Psicologo vê todos os pagamentos associados a ele
        return allPayments.filter((p) => !p.userId || p.userId === userId)
      } else if (role === 'paciente' && userName) {
        // Paciente vê apenas seus próprios pagamentos (por nome ou email)
        return allPayments.filter((p) => {
          const patientNameLower = p.patientName?.toLowerCase()
          const userNameLower = userName.toLowerCase()
          return patientNameLower === userNameLower
        })
      }
      
      return []
    } catch (error) {
      console.error('Error fetching payments:', error)
      return []
    }
  }

  async getById(id: string): Promise<Payment> {
    return jsonServerClient.get<Payment>(`${this.endpoint}/${id}`)
  }

  async create(data: CreatePaymentData): Promise<Payment> {
    const userId = getCurrentUserId()
    const paymentData = {
      ...data,
      receiptGenerated: data.receiptGenerated || false,
      userId: userId || undefined, // Associar ao usuário logado
    }
    return jsonServerClient.post<Payment>(this.endpoint, paymentData)
  }

  async update(id: string, data: UpdatePaymentData): Promise<Payment> {
    return jsonServerClient.patch<Payment>(`${this.endpoint}/${id}`, data)
  }

  async delete(id: string): Promise<void> {
    return jsonServerClient.delete<void>(`${this.endpoint}/${id}`)
  }

  async getByPatient(patientId: string): Promise<Payment[]> {
    try {
      const payments = await this.list()
      return payments.filter((payment) => payment.patientId === patientId)
    } catch (error) {
      console.error('Error fetching payments by patient:', error)
      return []
    }
  }

  async getByStatus(status: Payment['status']): Promise<Payment[]> {
    try {
      const payments = await this.list()
      return payments.filter((payment) => payment.status === status)
    } catch (error) {
      console.error('Error fetching payments by status:', error)
      return []
    }
  }

  async getByDateRange(startDate: string, endDate: string): Promise<Payment[]> {
    try {
      const payments = await this.list()
      return payments.filter((payment) => {
        const paymentDate = new Date(payment.date)
        const start = new Date(startDate)
        const end = new Date(endDate)
        return paymentDate >= start && paymentDate <= end
      })
    } catch (error) {
      console.error('Error fetching payments by date range:', error)
      return []
    }
  }

  calculateStats(payments: Payment[]): PaymentStats {
    const total = payments.reduce((sum, p) => sum + (p.status === 'completed' ? p.amount : 0), 0)

    const byMethod: Record<string, { count: number; amount: number }> = {}
    const byStatus: Record<string, { count: number; amount: number }> = {}
    const monthly: Record<string, { amount: number; count: number }> = {}

    payments.forEach((payment) => {
      // Por método
      if (!byMethod[payment.method]) {
        byMethod[payment.method] = { count: 0, amount: 0 }
      }
      if (payment.status === 'completed') {
        byMethod[payment.method].count++
        byMethod[payment.method].amount += payment.amount
      }

      // Por status
      if (!byStatus[payment.status]) {
        byStatus[payment.status] = { count: 0, amount: 0 }
      }
      byStatus[payment.status].count++
      byStatus[payment.status].amount += payment.amount

      // Por mês
      const date = new Date(payment.date)
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
      if (!monthly[monthKey]) {
        monthly[monthKey] = { amount: 0, count: 0 }
      }
      if (payment.status === 'completed') {
        monthly[monthKey].amount += payment.amount
        monthly[monthKey].count++
      }
    })

    // Calcular percentuais
    const byMethodWithPercentage: Record<string, { count: number; amount: number; percentage: number }> = {}
    Object.keys(byMethod).forEach((method) => {
      byMethodWithPercentage[method] = {
        ...byMethod[method],
        percentage: total > 0 ? (byMethod[method].amount / total) * 100 : 0,
      }
    })

    // Converter monthly para array ordenado
    const monthlyArray = Object.entries(monthly)
      .map(([month, data]) => ({ month, ...data }))
      .sort((a, b) => a.month.localeCompare(b.month))

    return {
      total,
      byMethod: byMethodWithPercentage,
      byStatus,
      monthly: monthlyArray,
    }
  }
}

export const financialService = new FinancialService()
