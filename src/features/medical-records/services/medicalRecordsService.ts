import { jsonServerClient } from '@/services/jsonServerClient'
import type { MedicalRecord, Attachment } from '@/types'

export interface CreateMedicalRecordData {
  patientId: string
  date: string
  content: string
  category?: 'evolucao' | 'anamnese' | 'avaliacao' | 'observacao' | 'outro'
  createdBy: string
  attachments?: Array<{
    id: string
    name: string
    type: 'pdf' | 'image'
    url: string
    uploadedAt: string
  }>
}

export interface UpdateMedicalRecordData {
  content?: string
  category?: 'evolucao' | 'anamnese' | 'avaliacao' | 'observacao' | 'outro'
  date?: string
}

class MedicalRecordsService {
  private readonly endpoint = '/medicalRecords'

  async list(): Promise<MedicalRecord[]> {
    try {
      return await jsonServerClient.get<MedicalRecord[]>(this.endpoint)
    } catch (error) {
      console.error('Error fetching medical records:', error)
      return []
    }
  }

  async getById(id: string): Promise<MedicalRecord> {
    return jsonServerClient.get<MedicalRecord>(`${this.endpoint}/${id}`)
  }

  async create(data: CreateMedicalRecordData): Promise<MedicalRecord> {
    const recordData = {
      ...data,
      version: 1,
    }
    return jsonServerClient.post<MedicalRecord>(this.endpoint, recordData)
  }

  async update(id: string, data: UpdateMedicalRecordData): Promise<MedicalRecord> {
    return jsonServerClient.patch<MedicalRecord>(`${this.endpoint}/${id}`, data)
  }

  async delete(id: string): Promise<void> {
    return jsonServerClient.delete<void>(`${this.endpoint}/${id}`)
  }

  async getByPatient(patientId: string): Promise<MedicalRecord[]> {
    try {
      const records = await this.list()
      return records.filter((record) => record.patientId === patientId)
    } catch (error) {
      console.error('Error fetching medical records by patient:', error)
      return []
    }
  }

  async getByCategory(category: MedicalRecord['category']): Promise<MedicalRecord[]> {
    try {
      const records = await this.list()
      return records.filter((record) => record.category === category)
    } catch (error) {
      console.error('Error fetching medical records by category:', error)
      return []
    }
  }

  async getByDateRange(startDate: string, endDate: string): Promise<MedicalRecord[]> {
    try {
      const records = await this.list()
      return records.filter((record) => {
        const recordDate = new Date(record.date)
        const start = new Date(startDate)
        const end = new Date(endDate)
        return recordDate >= start && recordDate <= end
      })
    } catch (error) {
      console.error('Error fetching medical records by date range:', error)
      return []
    }
  }
}

export const medicalRecordsService = new MedicalRecordsService()
