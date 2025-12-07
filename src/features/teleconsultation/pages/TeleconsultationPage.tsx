'use client'

import { PageHeader } from '@/components/layout/PageHeader'
import { Video } from 'lucide-react'

export function TeleconsultationPage() {
  return (
    <div className="p-6 lg:p-8">
      <PageHeader title="Teleconsulta" subtitle="Consultas online com pacientes" />
      <div className="bg-card rounded-xl border border-border p-12 text-center">
        <Video className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
        <p className="text-muted-foreground">Funcionalidade de teleconsulta em desenvolvimento</p>
      </div>
    </div>
  )
}

