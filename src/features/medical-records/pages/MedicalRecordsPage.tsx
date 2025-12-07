'use client'

import { PageHeader } from '@/components/layout/PageHeader'
import { mockMedicalRecords } from '@/data/mockData'

export function MedicalRecordsPage() {
  return (
    <div className="p-6 lg:p-8">
      <PageHeader title="Prontuário" subtitle="Registros médicos dos pacientes" />
      <div className="space-y-4">
        {mockMedicalRecords.map((record) => (
          <div key={record.id} className="bg-card rounded-xl border border-border p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">{record.date}</span>
            </div>
            <p className="text-foreground">{record.content}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

