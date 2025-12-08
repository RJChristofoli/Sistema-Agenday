'use client'

import { Calendar } from 'lucide-react'

export function PatientPortalPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-8">
      <div className="w-full max-w-md text-center">
        <div className="w-16 h-16 rounded-xl bg-primary flex items-center justify-center mx-auto mb-6">
          <Calendar className="h-8 w-8 text-primary-foreground" />
        </div>
        <h1 className="text-2xl font-bold text-foreground mb-2">Portal do Paciente</h1>
        <p className="text-muted-foreground">Portal em desenvolvimento</p>
      </div>
    </div>
  )
}

