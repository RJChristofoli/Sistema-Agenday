import { jsonServerClient } from '@/services/jsonServerClient'
import { agendaService } from '@/features/agenda/services/agendaService'
import type { Appointment } from '@/types'

export interface TeleconsultationConfig {
  id: string
  defaultPlatform: 'google-meet' | 'zoom' | 'teams'
  autoGenerateLink: boolean
  sendLinkByEmail: boolean
  reminder15MinBefore: boolean
  reminder1HourBefore: boolean
  reminder24HoursBefore: boolean
}

export interface UpdateTeleconsultationConfig {
  defaultPlatform?: 'google-meet' | 'zoom' | 'teams'
  autoGenerateLink?: boolean
  sendLinkByEmail?: boolean
  reminder15MinBefore?: boolean
  reminder1HourBefore?: boolean
  reminder24HoursBefore?: boolean
}

class TeleconsultationService {
  private readonly endpoint = '/teleconsultationConfig'

  async getConfig(): Promise<TeleconsultationConfig | null> {
    try {
      const configs = await jsonServerClient.get<TeleconsultationConfig[]>(this.endpoint)
      return configs[0] || null
    } catch (error) {
      console.error('Error fetching teleconsultation config:', error)
      return null
    }
  }

  async updateConfig(data: UpdateTeleconsultationConfig): Promise<TeleconsultationConfig> {
    try {
      const currentConfig = await this.getConfig()
      if (!currentConfig) {
        // Criar nova configuração se não existir
        const newConfig: TeleconsultationConfig = {
          id: '1',
          defaultPlatform: data.defaultPlatform || 'google-meet',
          autoGenerateLink: data.autoGenerateLink ?? true,
          sendLinkByEmail: data.sendLinkByEmail ?? true,
          reminder15MinBefore: data.reminder15MinBefore ?? true,
          reminder1HourBefore: data.reminder1HourBefore ?? false,
          reminder24HoursBefore: data.reminder24HoursBefore ?? true,
        }
        return await jsonServerClient.post<TeleconsultationConfig>(this.endpoint, newConfig)
      }
      return await jsonServerClient.patch<TeleconsultationConfig>(
        `${this.endpoint}/${currentConfig.id}`,
        data,
      )
    } catch (error) {
      console.error('Error updating teleconsultation config:', error)
      throw error
    }
  }

  async getTeleconsultations(): Promise<Appointment[]> {
    try {
      const appointments = await agendaService.list()
      return appointments.filter((apt) => apt.type === 'teleconsulta')
    } catch (error) {
      console.error('Error fetching teleconsultations:', error)
      return []
    }
  }

  async getTodayTeleconsultations(): Promise<Appointment[]> {
    try {
      const today = new Date().toISOString().split('T')[0]
      const teleconsultations = await this.getTeleconsultations()
      return teleconsultations.filter((apt) => apt.date === today)
    } catch (error) {
      console.error('Error fetching today teleconsultations:', error)
      return []
    }
  }

  async getUpcomingTeleconsultations(): Promise<Appointment[]> {
    try {
      const today = new Date().toISOString().split('T')[0]
      const teleconsultations = await this.getTeleconsultations()
      return teleconsultations.filter((apt) => apt.date > today)
    } catch (error) {
      console.error('Error fetching upcoming teleconsultations:', error)
      return []
    }
  }

  async getCompletedTeleconsultations(): Promise<Appointment[]> {
    try {
      const teleconsultations = await this.getTeleconsultations()
      return teleconsultations.filter((apt) => apt.status === 'completed')
    } catch (error) {
      console.error('Error fetching completed teleconsultations:', error)
      return []
    }
  }

  async generateMeetingLink(appointmentId: string): Promise<string> {
    try {
      const appointment = await agendaService.getById(appointmentId)
      const config = await this.getConfig()
      const platform = config?.defaultPlatform || 'google-meet'

      let baseUrl = ''
      switch (platform) {
        case 'google-meet':
          baseUrl = 'https://meet.google.com'
          break
        case 'zoom':
          baseUrl = 'https://zoom.us/j'
          break
        case 'teams':
          baseUrl = 'https://teams.microsoft.com/l/meetup-join'
          break
      }

      const meetingId = Math.random().toString(36).substring(7)
      const meetingLink = `${baseUrl}/${meetingId}`

      // Atualizar appointment com o link
      await agendaService.update(appointmentId, { meetingLink })

      return meetingLink
    } catch (error) {
      console.error('Error generating meeting link:', error)
      throw error
    }
  }

  async getMonthlyStats(): Promise<{ total: number; completed: number; thisMonth: number }> {
    try {
      const teleconsultations = await this.getTeleconsultations()
      const currentMonth = new Date().getMonth()
      const currentYear = new Date().getFullYear()

      const thisMonthTeleconsultations = teleconsultations.filter((apt) => {
        const aptDate = new Date(apt.date)
        return aptDate.getMonth() === currentMonth && aptDate.getFullYear() === currentYear
      })

      return {
        total: teleconsultations.length,
        completed: teleconsultations.filter((apt) => apt.status === 'completed').length,
        thisMonth: thisMonthTeleconsultations.length,
      }
    } catch (error) {
      console.error('Error fetching monthly stats:', error)
      return { total: 0, completed: 0, thisMonth: 0 }
    }
  }
}

export const teleconsultationService = new TeleconsultationService()
