// Temporary mock data - will be moved to features later
export const mockNotifications: Array<{
  id: string
  type: 'appointment' | 'cancellation' | 'payment' | 'system'
  title: string
  message: string
  read: boolean
  createdAt: string
}> = [
  {
    id: '1',
    type: 'appointment',
    title: 'Nova consulta agendada',
    message: 'Paciente João Silva agendou uma consulta para amanhã',
    read: false,
    createdAt: '2024-12-07T10:00:00Z',
  },
]


