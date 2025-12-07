'use client'

import { PageHeader } from '@/components/layout/PageHeader'
import { Settings } from 'lucide-react'

export function SettingsPage() {
  return (
    <div className="p-6 lg:p-8">
      <PageHeader title="Configurações" subtitle="Ajustes do sistema" />
      <div className="bg-card rounded-xl border border-border p-12 text-center">
        <Settings className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
        <p className="text-muted-foreground">Funcionalidade de configurações em desenvolvimento</p>
      </div>
    </div>
  )
}

