'use client'

import { PageHeader } from '@/components/layout/PageHeader'
import { MessageSquare } from 'lucide-react'

export function CommunicationsPage() {
  return (
    <div className="p-6 lg:p-8">
      <PageHeader title="Comunicações" subtitle="Mensagens e templates" />
      <div className="bg-card rounded-xl border border-border p-12 text-center">
        <MessageSquare className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
        <p className="text-muted-foreground">Funcionalidade de comunicações em desenvolvimento</p>
      </div>
    </div>
  )
}

