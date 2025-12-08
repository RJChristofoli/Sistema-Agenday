import { jsonServerClient } from '@/services/jsonServerClient'
import type { Notification } from '@/types'

export interface CreateNotificationData {
  type: 'appointment' | 'cancellation' | 'payment' | 'system'
  title: string
  message: string
  read?: boolean
}

export interface UpdateNotificationData {
  read?: boolean
  title?: string
  message?: string
}

class NotificationsService {
  private readonly endpoint = '/notifications'

  async list(): Promise<Notification[]> {
    try {
      return await jsonServerClient.get<Notification[]>(this.endpoint)
    } catch (error) {
      console.error('Error fetching notifications:', error)
      return []
    }
  }

  async getById(id: string): Promise<Notification> {
    return jsonServerClient.get<Notification>(`${this.endpoint}/${id}`)
  }

  async create(data: CreateNotificationData): Promise<Notification> {
    const notificationData = {
      ...data,
      read: data.read || false,
      createdAt: new Date().toISOString(),
    }
    return jsonServerClient.post<Notification>(this.endpoint, notificationData)
  }

  async update(id: string, data: UpdateNotificationData): Promise<Notification> {
    return jsonServerClient.patch<Notification>(`${this.endpoint}/${id}`, data)
  }

  async delete(id: string): Promise<void> {
    return jsonServerClient.delete<void>(`${this.endpoint}/${id}`)
  }

  async markAsRead(id: string): Promise<Notification> {
    return this.update(id, { read: true })
  }

  async markAllAsRead(): Promise<void> {
    try {
      const notifications = await this.list()
      const unreadNotifications = notifications.filter((n) => !n.read)
      await Promise.all(unreadNotifications.map((n) => this.markAsRead(n.id)))
    } catch (error) {
      console.error('Error marking all notifications as read:', error)
      throw error
    }
  }

  async getUnread(): Promise<Notification[]> {
    try {
      const notifications = await this.list()
      return notifications.filter((notification) => !notification.read)
    } catch (error) {
      console.error('Error fetching unread notifications:', error)
      return []
    }
  }

  async getByType(type: Notification['type']): Promise<Notification[]> {
    try {
      const notifications = await this.list()
      return notifications.filter((notification) => notification.type === type)
    } catch (error) {
      console.error('Error fetching notifications by type:', error)
      return []
    }
  }
}

export const notificationsService = new NotificationsService()
