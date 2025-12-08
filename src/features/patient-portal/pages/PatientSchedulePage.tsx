'use client'

import { useState, useEffect } from 'react'
import { Calendar, Clock, Video, MapPin, AlertCircle } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useAuth } from '@/contexts/AuthContext'
import { agendaService } from '@/features/agenda/services/agendaService'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

export function PatientSchedulePage() {
  const { user } = useAuth()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [appointments, setAppointments] = useState<any[]>([])
  const [formData, setFormData] = useState({
    date: '',
    time: '',
    duration: 60,
    type: 'presencial' as 'presencial' | 'teleconsulta',
    notes: '',
  })

  useEffect(() => {
    loadAppointments()
  }, [])

  const loadAppointments = async () => {
    try {
      const allAppointments = await agendaService.list()
      setAppointments(allAppointments)
    } catch (error) {
      console.error('Error loading appointments:', error)
    }
  }

  const checkTimeConflict = (date: string, time: string, duration: number): boolean => {
    const appointmentsForDate = appointments.filter((apt) => apt.date === date)
    
    const [newHour, newMinute] = time.split(':').map(Number)
    const newStartMinutes = newHour * 60 + newMinute
    const newEndMinutes = newStartMinutes + duration

    for (const apt of appointmentsForDate) {
      const [aptHour, aptMinute] = apt.time.split(':').map(Number)
      const aptStartMinutes = aptHour * 60 + aptMinute
      const aptEndMinutes = aptStartMinutes + apt.duration

      // Verifica sobreposição
      if (
        (newStartMinutes >= aptStartMinutes && newStartMinutes < aptEndMinutes) ||
        (newEndMinutes > aptStartMinutes && newEndMinutes <= aptEndMinutes) ||
        (newStartMinutes <= aptStartMinutes && newEndMinutes >= aptEndMinutes)
      ) {
        return true
      }
    }
    return false
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.date || !formData.time) {
      toast.error('Preencha todos os campos obrigatórios')
      return
    }

    // Validar conflito de horário
    if (checkTimeConflict(formData.date, formData.time, formData.duration)) {
      toast.error('Este horário já está ocupado. Por favor, escolha outro horário.')
      return
    }

    // Validar que a data não é no passado
    const selectedDate = new Date(`${formData.date}T${formData.time}`)
    const now = new Date()
    if (selectedDate < now) {
      toast.error('Não é possível agendar consultas no passado')
      return
    }

    try {
      setLoading(true)
      await agendaService.create({
        patientId: user?.id || '',
        patientName: user?.name || user?.email || 'Paciente',
        date: formData.date,
        time: formData.time,
        duration: formData.duration,
        status: 'scheduled',
        type: formData.type,
        paymentStatus: 'pending',
        value: 150, // Valor padrão
        notes: formData.notes,
      })

      toast.success('Consulta agendada com sucesso!')
      router.push('/portal-paciente/consultas')
    } catch (error: any) {
      toast.error(error?.message || 'Erro ao agendar consulta')
    } finally {
      setLoading(false)
    }
  }

  // Gerar horários disponíveis (8h às 18h)
  const availableHours = Array.from({ length: 11 }, (_, i) => {
    const hour = 8 + i
    return `${String(hour).padStart(2, '0')}:00`
  })

  // Data mínima: hoje
  const minDate = new Date().toISOString().split('T')[0]

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        title="Agendar Consulta"
        subtitle="Preencha os dados para agendar sua consulta"
      />

      <div className="max-w-2xl mx-auto">
        <form onSubmit={handleSubmit} className="bg-card rounded-xl border border-border p-6 space-y-6 animate-fade-in-up">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="date">Data *</Label>
              <Input
                id="date"
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                min={minDate}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="time">Horário *</Label>
              <Select
                value={formData.time}
                onValueChange={(value) => setFormData({ ...formData, time: value })}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o horário" />
                </SelectTrigger>
                <SelectContent>
                  {availableHours.map((hour) => (
                    <SelectItem key={hour} value={hour}>
                      {hour}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="duration">Duração (minutos) *</Label>
              <Select
                value={formData.duration.toString()}
                onValueChange={(value) => setFormData({ ...formData, duration: parseInt(value) })}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione a duração" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="30">30 minutos</SelectItem>
                  <SelectItem value="60">60 minutos</SelectItem>
                  <SelectItem value="90">90 minutos</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="type">Tipo de Consulta *</Label>
              <Select
                value={formData.type}
                onValueChange={(value: 'presencial' | 'teleconsulta') =>
                  setFormData({ ...formData, type: value })
                }
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="presencial">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      Presencial
                    </div>
                  </SelectItem>
                  <SelectItem value="teleconsulta">
                    <div className="flex items-center gap-2">
                      <Video className="h-4 w-4" />
                      Teleconsulta
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Observações</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Informações adicionais sobre a consulta..."
              rows={4}
            />
          </div>

          {formData.date && formData.time && checkTimeConflict(formData.date, formData.time, formData.duration) && (
            <div className="flex items-start gap-2 p-4 rounded-lg bg-warning/10 border border-warning/20">
              <AlertCircle className="h-5 w-5 text-warning mt-0.5" />
              <div>
                <p className="text-sm font-medium text-warning">Horário ocupado</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Este horário já está ocupado. Por favor, escolha outro horário.
                </p>
              </div>
            </div>
          )}

          <div className="flex gap-4 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              className="flex-1"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              className="flex-1 btn-gradient"
              disabled={loading || (formData.date && formData.time && checkTimeConflict(formData.date, formData.time, formData.duration))}
            >
              {loading ? 'Agendando...' : 'Agendar Consulta'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
