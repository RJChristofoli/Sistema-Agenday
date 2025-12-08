import { jsonServerClient } from '@/services/jsonServerClient'
import type { Patient } from '@/types'

export interface CreatePatientData {
  name: string
  email: string
  phone: string
  birthDate: string
  cpf: string
  address?: string
  emergencyContact?: string
  status?: 'active' | 'inactive'
  consentAccepted?: boolean
}

export interface UpdatePatientData {
  name?: string
  email?: string
  phone?: string
  birthDate?: string
  cpf?: string
  address?: string
  emergencyContact?: string
  status?: 'active' | 'inactive'
  consentAccepted?: boolean
  consentVersion?: string
  consentDate?: string
}

export interface PatientStats {
  total: number
  active: number
  inactive: number
  byMonth: Array<{ month: string; count: number }>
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

class PatientsService {
  private readonly endpoint = '/patients'

  async list(): Promise<Patient[]> {
    try {
      const allPatients = await jsonServerClient.get<Patient[]>(this.endpoint)
      const role = getCurrentUserRole()
      const userId = getCurrentUserId()
      
      // Psicologo vê todos os pacientes associados a ele
      // Paciente não deve ver pacientes (não tem acesso a esta funcionalidade)
      if (role === 'psicologo' && userId) {
        return allPatients.filter((p) => !p.userId || p.userId === userId)
      }
      
      // Se não há role ou userId, retornar vazio (não autenticado)
      return []
    } catch (error) {
      console.error('Error fetching patients:', error)
      return []
    }
  }

  async getById(id: string): Promise<Patient> {
    return jsonServerClient.get<Patient>(`${this.endpoint}/${id}`)
  }

  async create(data: CreatePatientData): Promise<Patient> {
    const userId = getCurrentUserId()
    const patientData = {
      ...data,
      status: data.status || 'active',
      consentAccepted: data.consentAccepted || false,
      createdAt: new Date().toISOString().split('T')[0],
      userId: userId || undefined, // Associar ao usuário logado
    }
    return jsonServerClient.post<Patient>(this.endpoint, patientData)
  }

  async update(id: string, data: UpdatePatientData): Promise<Patient> {
    return jsonServerClient.patch<Patient>(`${this.endpoint}/${id}`, data)
  }

  async delete(id: string): Promise<void> {
    return jsonServerClient.delete<void>(`${this.endpoint}/${id}`)
  }

  async getByStatus(status: 'active' | 'inactive'): Promise<Patient[]> {
    try {
      const patients = await this.list()
      return patients.filter((patient) => patient.status === status)
    } catch (error) {
      console.error('Error fetching patients by status:', error)
      return []
    }
  }

  async search(query: string): Promise<Patient[]> {
    try {
      const patients = await this.list()
      const lowerQuery = query.toLowerCase()
      return patients.filter(
        (patient) =>
          patient.name.toLowerCase().includes(lowerQuery) ||
          patient.email.toLowerCase().includes(lowerQuery) ||
          patient.cpf.includes(query)
      )
    } catch (error) {
      console.error('Error searching patients:', error)
      return []
    }
  }

  calculateStats(patients: Patient[]): PatientStats {
    const total = patients.length
    const active = patients.filter((p) => p.status === 'active').length
    const inactive = patients.filter((p) => p.status === 'inactive').length

    const byMonth: Record<string, number> = {}

    patients.forEach((patient) => {
      const date = new Date(patient.createdAt)
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
      byMonth[monthKey] = (byMonth[monthKey] || 0) + 1
    })

    const byMonthArray = Object.entries(byMonth)
      .map(([month, count]) => ({ month, count }))
      .sort((a, b) => a.month.localeCompare(b.month))

    return {
      total,
      active,
      inactive,
      byMonth: byMonthArray,
    }
  }
}

export const patientsService = new PatientsService()
