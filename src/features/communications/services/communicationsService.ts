import { jsonServerClient } from '@/services/jsonServerClient'
import type { MessageTemplate } from '@/types'

export interface CreateMessageTemplateData {
  name: string
  content: string
  channel: 'whatsapp' | 'sms' | 'email'
  type: 'reminder' | 'confirmation' | 'cancellation' | 'custom'
}

export interface UpdateMessageTemplateData {
  name?: string
  content?: string
  channel?: 'whatsapp' | 'sms' | 'email'
  type?: 'reminder' | 'confirmation' | 'cancellation' | 'custom'
}

class CommunicationsService {
  private readonly endpoint = '/messageTemplates'

  async list(): Promise<MessageTemplate[]> {
    try {
      return await jsonServerClient.get<MessageTemplate[]>(this.endpoint)
    } catch (error) {
      console.error('Error fetching message templates:', error)
      return []
    }
  }

  async getById(id: string): Promise<MessageTemplate> {
    return jsonServerClient.get<MessageTemplate>(`${this.endpoint}/${id}`)
  }

  async create(data: CreateMessageTemplateData): Promise<MessageTemplate> {
    return jsonServerClient.post<MessageTemplate>(this.endpoint, data)
  }

  async update(id: string, data: UpdateMessageTemplateData): Promise<MessageTemplate> {
    return jsonServerClient.patch<MessageTemplate>(`${this.endpoint}/${id}`, data)
  }

  async delete(id: string): Promise<void> {
    return jsonServerClient.delete<void>(`${this.endpoint}/${id}`)
  }

  async getByChannel(channel: MessageTemplate['channel']): Promise<MessageTemplate[]> {
    try {
      const templates = await this.list()
      return templates.filter((template) => template.channel === channel)
    } catch (error) {
      console.error('Error fetching message templates by channel:', error)
      return []
    }
  }

  async getByType(type: MessageTemplate['type']): Promise<MessageTemplate[]> {
    try {
      const templates = await this.list()
      return templates.filter((template) => template.type === type)
    } catch (error) {
      console.error('Error fetching message templates by type:', error)
      return []
    }
  }
}

export const communicationsService = new CommunicationsService()
