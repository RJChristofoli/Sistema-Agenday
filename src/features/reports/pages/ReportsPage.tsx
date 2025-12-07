'use client'

import { PageHeader } from '@/components/layout/PageHeader'
import { BarChart3 } from 'lucide-react'

export function ReportsPage() {
  return (
    <div className="p-6 lg:p-8">
      <PageHeader title="Relatórios" subtitle="Análises e estatísticas" />
      <div className="bg-card rounded-xl border border-border p-12 text-center">
        <BarChart3 className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
        <p className="text-muted-foreground">Funcionalidade de relatórios em desenvolvimento</p>
      </div>
    </div>
  )
}

