// API Service para consumir dados do json-server
// Em desenvolvimento, o json-server roda na porta 3001
// Execute: npm run json-server

const JSON_SERVER_URL = process.env.NEXT_PUBLIC_JSON_SERVER_URL || 'http://localhost:3001'

export async function fetchPatients() {
  try {
    const response = await fetch(`${JSON_SERVER_URL}/patients`)
    if (!response.ok) {
      throw new Error('Failed to fetch patients')
    }
    return response.json()
  } catch (error) {
    console.error('Error fetching patients:', error)
    // Retorna dados mock em caso de erro
    return []
  }
}

export async function fetchMedicalRecords() {
  try {
    const response = await fetch(`${JSON_SERVER_URL}/medicalRecords`)
    if (!response.ok) {
      throw new Error('Failed to fetch medical records')
    }
    return response.json()
  } catch (error) {
    console.error('Error fetching medical records:', error)
    // Retorna dados mock em caso de erro
    return []
  }
}

export async function fetchMedicalRecordById(id: string) {
  try {
    const response = await fetch(`${JSON_SERVER_URL}/medicalRecords/${id}`)
    if (!response.ok) {
      throw new Error('Failed to fetch medical record')
    }
    return response.json()
  } catch (error) {
    console.error('Error fetching medical record:', error)
    throw error
  }
}

export async function createMedicalRecord(record: {
  patientId: string
  date: string
  content: string
  category?: string
  createdBy: string
  attachments?: Array<{
    id: string
    name: string
    type: 'pdf' | 'image'
    url: string
    uploadedAt: string
  }>
}) {
  try {
    const response = await fetch(`${JSON_SERVER_URL}/medicalRecords`, {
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
  } catch (error) {
    console.error('Error creating medical record:', error)
    throw error
  }
}

export async function updateMedicalRecord(id: string, record: Partial<{
  content: string
  category: string
  date: string
}>) {
  try {
    const response = await fetch(`${JSON_SERVER_URL}/medicalRecords/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(record),
    })
    if (!response.ok) {
      throw new Error('Failed to update medical record')
    }
    return response.json()
  } catch (error) {
    console.error('Error updating medical record:', error)
    throw error
  }
}

export async function deleteMedicalRecord(id: string) {
  try {
    const response = await fetch(`${JSON_SERVER_URL}/medicalRecords/${id}`, {
      method: 'DELETE',
    })
    if (!response.ok) {
      throw new Error('Failed to delete medical record')
    }
    return response.json()
  } catch (error) {
    console.error('Error deleting medical record:', error)
    throw error
  }
}

export async function fetchAppointments() {
  try {
    const response = await fetch(`${JSON_SERVER_URL}/appointments`)
    if (!response.ok) {
      throw new Error('Failed to fetch appointments')
    }
    return response.json()
  } catch (error) {
    console.error('Error fetching appointments:', error)
    return []
  }
}

export async function fetchPayments() {
  try {
    const response = await fetch(`${JSON_SERVER_URL}/payments`)
    if (!response.ok) {
      throw new Error('Failed to fetch payments')
    }
    return response.json()
  } catch (error) {
    console.error('Error fetching payments:', error)
    return []
  }
}

export async function fetchMessageTemplates() {
  try {
    const response = await fetch(`${JSON_SERVER_URL}/messageTemplates`)
    if (!response.ok) {
      throw new Error('Failed to fetch message templates')
    }
    return response.json()
  } catch (error) {
    console.error('Error fetching message templates:', error)
    return []
  }
}

export async function fetchNotifications() {
  try {
    const response = await fetch(`${JSON_SERVER_URL}/notifications`)
    if (!response.ok) {
      throw new Error('Failed to fetch notifications')
    }
    return response.json()
  } catch (error) {
    console.error('Error fetching notifications:', error)
    return []
  }
}
