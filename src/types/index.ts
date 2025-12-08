// Tipos globais da aplicação

export interface BaseEntity {
  id: string
  createdAt: string
  updatedAt: string
}

export interface ApiResponse<T> {
  data: T
  message?: string
  error?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}

// Tipos de domínio

export interface User {
  id: string
  email: string
  password: string
  name: string
  role: 'psicologo' | 'paciente'
  phone: string
  crp?: string
  uf?: string
  createdAt: string
  updatedAt: string
}

export interface PasswordResetToken {
  id: string
  userId: string
  token: string
  expiresAt: string
  used: boolean
  createdAt: string
}

export interface Patient {
  id: string
  name: string
  email: string
  phone: string
  birthDate: string
  cpf: string
  address?: string
  emergencyContact?: string
  createdAt: string
  lastAppointment?: string
  status: 'active' | 'inactive'
  consentAccepted: boolean
  consentVersion?: string
  consentDate?: string
  userId?: string // ID do psicólogo que gerencia este paciente
}

export interface Appointment {
  id: string
  patientId: string
  patientName: string
  date: string
  time: string
  duration: number
  status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled' | 'no-show'
  type: 'presencial' | 'teleconsulta'
  notes?: string
  meetingLink?: string
  paymentStatus: 'pending' | 'paid' | 'partial'
  value: number
  userId?: string // ID do psicólogo que criou/gerencia esta consulta
}

export interface MedicalRecord {
  id: string
  patientId: string
  date: string
  content: string
  category?: 'evolucao' | 'anamnese' | 'avaliacao' | 'observacao' | 'outro'
  attachments?: Attachment[]
  createdBy: string
  version: number
  previousVersionId?: string
  userId?: string // ID do psicólogo que criou este registro
}

export interface Attachment {
  id: string
  name: string
  type: 'pdf' | 'image'
  url: string
  uploadedAt: string
}

export interface Payment {
  id: string
  patientId: string
  patientName: string
  appointmentId?: string
  amount: number
  method: 'pix' | 'card' | 'cash' | 'transfer'
  status: 'pending' | 'completed' | 'cancelled'
  date: string
  receiptGenerated: boolean
  userId?: string // ID do psicólogo que gerencia este pagamento
}

export interface Professional {
  id: string
  name: string
  email: string
  phone: string
  crp: string
  uf: string
  specialties: string[]
  sessionValue: number
  sessionDuration: number
  photo?: string
}

export interface ScheduleConfig {
  dayOfWeek: number
  startTime: string
  endTime: string
  enabled: boolean
}

export interface MessageTemplate {
  id: string
  name: string
  content: string
  channel: 'whatsapp' | 'sms' | 'email'
  type: 'reminder' | 'confirmation' | 'cancellation' | 'custom'
}

export interface Notification {
  id: string
  type: 'appointment' | 'cancellation' | 'payment' | 'system'
  title: string
  message: string
  read: boolean
  createdAt: string
}

