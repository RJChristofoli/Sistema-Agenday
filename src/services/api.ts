// API Service para consumir dados do json-server
// Em desenvolvimento, o json-server roda na porta 3001
// Execute: npm run json-server

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

export async function fetchPatients() {
  const response = await fetch(`${API_BASE_URL}/patients`)
  if (!response.ok) {
    throw new Error('Failed to fetch patients')
  }
  return response.json()
}

export async function fetchMedicalRecords() {
  const response = await fetch(`${API_BASE_URL}/medicalRecords`)
  if (!response.ok) {
    throw new Error('Failed to fetch medical records')
  }
  return response.json()
}

export async function fetchMedicalRecordById(id: string) {
  const response = await fetch(`${API_BASE_URL}/medicalRecords/${id}`)
  if (!response.ok) {
    throw new Error('Failed to fetch medical record')
  }
  return response.json()
}

export async function createMedicalRecord(record: {
  patientId: string
  date: string
  content: string
  category?: string
  createdBy: string
}) {
  const response = await fetch(`${API_BASE_URL}/medicalRecords`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      ...record,
      version: 1,
    }),
  })
  if (!response.ok) {
    throw new Error('Failed to create medical record')
  }
  return response.json()
}

export async function fetchAppointments() {
  const response = await fetch(`${API_BASE_URL}/appointments`)
  if (!response.ok) {
    throw new Error('Failed to fetch appointments')
  }
  return response.json()
}

export async function fetchPayments() {
  const response = await fetch(`${API_BASE_URL}/payments`)
  if (!response.ok) {
    throw new Error('Failed to fetch payments')
  }
  return response.json()
}

export async function fetchMessageTemplates() {
  const response = await fetch(`${API_BASE_URL}/messageTemplates`)
  if (!response.ok) {
    throw new Error('Failed to fetch message templates')
  }
  return response.json()
}

export async function fetchNotifications() {
  const response = await fetch(`${API_BASE_URL}/notifications`)
  if (!response.ok) {
    throw new Error('Failed to fetch notifications')
  }
  return response.json()
}
