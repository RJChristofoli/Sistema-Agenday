import { jsonServerClient } from '@/services/jsonServerClient'
import type { Professional, ScheduleConfig } from '@/types'

export interface Settings {
  id: string
  // Políticas de Agendamento
  cancellationMinHours: number
  cancellationLateFee: number // percentual
  noShowFee: number // percentual
  noShowWarningAfter: number // número de faltas
  policyMessage: string
  // Notificações
  notifyNewAppointments: boolean
  notifyCancellations: boolean
  notifyPayments: boolean
  notifyDailySummary: boolean
  notifyByEmail: boolean
}

export interface UpdateSettings {
  cancellationMinHours?: number
  cancellationLateFee?: number
  noShowFee?: number
  noShowWarningAfter?: number
  policyMessage?: string
  notifyNewAppointments?: boolean
  notifyCancellations?: boolean
  notifyPayments?: boolean
  notifyDailySummary?: boolean
  notifyByEmail?: boolean
}

export interface UpdateProfessional {
  name?: string
  email?: string
  phone?: string
  crp?: string
  uf?: string
  specialties?: string[]
  sessionValue?: number
  sessionDuration?: number
  photo?: string
}

class SettingsService {
  private readonly settingsEndpoint = '/settings'
  private readonly professionalEndpoint = '/professional'
  private readonly scheduleEndpoint = '/scheduleConfig'

  // Professional
  async getProfessional(): Promise<Professional | null> {
    try {
      const professionals = await jsonServerClient.get<Professional[]>(this.professionalEndpoint)
      return professionals[0] || null
    } catch (error) {
      console.error('Error fetching professional:', error)
      return null
    }
  }

  async updateProfessional(data: UpdateProfessional): Promise<Professional> {
    try {
      const current = await this.getProfessional()
      if (!current) {
        throw new Error('Professional not found')
      }
      return await jsonServerClient.patch<Professional>(`${this.professionalEndpoint}/${current.id}`, data)
    } catch (error) {
      console.error('Error updating professional:', error)
      throw error
    }
  }

  // Schedule Config
  async getScheduleConfig(): Promise<ScheduleConfig[]> {
    try {
      return await jsonServerClient.get<ScheduleConfig[]>(this.scheduleEndpoint)
    } catch (error) {
      console.error('Error fetching schedule config:', error)
      return []
    }
  }

  async updateScheduleConfig(configs: ScheduleConfig[]): Promise<ScheduleConfig[]> {
    try {
      // Atualizar cada configuração individualmente
      const updatedConfigs: ScheduleConfig[] = []
      for (const config of configs) {
        // Buscar configuração existente pelo dayOfWeek
        const existingConfigs = await this.getScheduleConfig()
        const existing = existingConfigs.find((c) => c.dayOfWeek === config.dayOfWeek)

        if (existing) {
          // Atualizar existente (assumindo que o id é o dayOfWeek como string)
          const updated = await jsonServerClient.patch<ScheduleConfig>(
            `${this.scheduleEndpoint}/${config.dayOfWeek}`,
            config,
          )
          updatedConfigs.push(updated)
        } else {
          // Criar novo
          const created = await jsonServerClient.post<ScheduleConfig>(this.scheduleEndpoint, config)
          updatedConfigs.push(created)
        }
      }
      return updatedConfigs
    } catch (error) {
      console.error('Error updating schedule config:', error)
      throw error
    }
  }

  async updateScheduleDay(dayOfWeek: number, config: Partial<ScheduleConfig>): Promise<ScheduleConfig> {
    try {
      return await jsonServerClient.patch<ScheduleConfig>(`${this.scheduleEndpoint}/${dayOfWeek}`, config)
    } catch (error) {
      console.error('Error updating schedule day:', error)
      throw error
    }
  }

  // Settings
  async getSettings(): Promise<Settings | null> {
    try {
      const settings = await jsonServerClient.get<Settings[]>(this.settingsEndpoint)
      return settings[0] || null
    } catch (error) {
      console.error('Error fetching settings:', error)
      return null
    }
  }

  async updateSettings(data: UpdateSettings): Promise<Settings> {
    try {
      const current = await this.getSettings()
      if (!current) {
        // Criar nova configuração se não existir
        const newSettings: Settings = {
          id: '1',
          cancellationMinHours: data.cancellationMinHours ?? 24,
          cancellationLateFee: data.cancellationLateFee ?? 50,
          noShowFee: data.noShowFee ?? 100,
          noShowWarningAfter: data.noShowWarningAfter ?? 2,
          policyMessage:
            data.policyMessage ??
            'Cancelamentos devem ser feitos com no mínimo 24h de antecedência. Faltas sem aviso prévio estão sujeitas a cobrança integral.',
          notifyNewAppointments: data.notifyNewAppointments ?? true,
          notifyCancellations: data.notifyCancellations ?? true,
          notifyPayments: data.notifyPayments ?? true,
          notifyDailySummary: data.notifyDailySummary ?? false,
          notifyByEmail: data.notifyByEmail ?? true,
        }
        return await jsonServerClient.post<Settings>(this.settingsEndpoint, newSettings)
      }
      return await jsonServerClient.patch<Settings>(`${this.settingsEndpoint}/${current.id}`, data)
    } catch (error) {
      console.error('Error updating settings:', error)
      throw error
    }
  }
}

export const settingsService = new SettingsService()
