'use client'

import { useState, useEffect, useMemo } from 'react'
import { Search, Plus } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { patientsService } from '../services/patientsService'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import type { Patient } from '@/types'

export function PatientsPage() {
  const [searchTerm, setSearchTerm] = useState('')
  const [isNewPatientOpen, setIsNewPatientOpen] = useState(false)
  const [patients, setPatients] = useState<Patient[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadPatients()
  }, [])

  const loadPatients = async () => {
    try {
      setLoading(true)
      const data = await patientsService.list()
      setPatients(data)
    } catch (error) {
      console.error('Error loading patients:', error)
      toast.error('Erro ao carregar pacientes')
    } finally {
      setLoading(false)
    }
  }

  const filteredPatients = useMemo(() => {
    return patients.filter(
      (p) => p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.email.toLowerCase().includes(searchTerm.toLowerCase()),
    )
  }, [patients, searchTerm])

  const handleNewPatient = async () => {
    try {
      // TODO: Implementar criação de paciente com dados do formulário
      toast.success('Paciente cadastrado com sucesso!')
      setIsNewPatientOpen(false)
      await loadPatients()
    } catch (error) {
      toast.error('Erro ao cadastrar paciente')
    }
  }

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        title="Pacientes"
        subtitle={`${patients.length} pacientes cadastrados`}
        action={
          <Dialog open={isNewPatientOpen} onOpenChange={setIsNewPatientOpen}>
            <DialogTrigger asChild>
              <Button className="btn-gradient gap-2">
                <Plus className="h-4 w-4" />
                Novo Paciente
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>Cadastrar Novo Paciente</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2 sm:col-span-2">
                    <Label>Nome completo *</Label>
                    <Input placeholder="Nome do paciente" />
                  </div>
                  <div className="space-y-2">
                    <Label>E-mail *</Label>
                    <Input type="email" placeholder="email@exemplo.com" />
                  </div>
                  <div className="space-y-2">
                    <Label>Telefone *</Label>
                    <Input placeholder="(11) 99999-9999" />
                  </div>
                </div>
                <Button onClick={handleNewPatient} className="w-full btn-gradient">
                  Cadastrar Paciente
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        }
      />

      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            placeholder="Buscar por nome ou email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {loading ? (
        <div className="text-center py-8 text-muted-foreground">Carregando pacientes...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredPatients.map((patient) => (
          <div key={patient.id} className="bg-card rounded-xl border border-border p-6 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="font-semibold text-foreground">{patient.name}</h3>
                <p className="text-sm text-muted-foreground">{patient.email}</p>
              </div>
            </div>
            <div className="space-y-2 text-sm">
              <p className="text-muted-foreground">{patient.phone}</p>
            </div>
          </div>
          ))}
        </div>
      )}
    </div>
  )
}

