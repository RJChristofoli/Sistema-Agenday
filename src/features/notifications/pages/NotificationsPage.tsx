'use client'

import { PageHeader } from '@/components/layout/PageHeader'
import { mockNotifications } from '@/data/mockData'

export function NotificationsPage() {
  return (
    <div className="p-6 lg:p-8">
      <PageHeader title="Notificações" subtitle="Central de notificações" />
      <div className="space-y-4">
        {mockNotifications.map((notification) => (
          <div key={notification.id} className="bg-card rounded-xl border border-border p-6">
            <div className="flex items-start gap-4">
              {!notification.read && <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />}
              <div className="flex-1">
                <h3 className="font-semibold text-foreground">{notification.title}</h3>
                <p className="text-sm text-muted-foreground mt-1">{notification.message}</p>
                <p className="text-xs text-muted-foreground mt-2">{notification.createdAt}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

