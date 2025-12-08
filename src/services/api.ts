/**
 * Cliente HTTP base para APIs reais (produção)
 * Separado do json-server que é apenas para desenvolvimento
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'

class ApiClient {
  private baseURL: string

  constructor(baseURL: string = API_BASE_URL) {
    this.baseURL = baseURL
  }

  private async request<T>(endpoint: string, config: RequestInit = {}): Promise<T> {
    const url = `${this.baseURL}${endpoint}`

    const defaultHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
    }

    // Adicionar token de autenticação se existir
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
    if (token) {
      defaultHeaders['Authorization'] = `Bearer ${token}`
    }

    const response = await fetch(url, {
      ...config,
      headers: {
        ...defaultHeaders,
        ...config.headers,
      },
    })

    if (!response.ok) {
      const errorMessage = await response.text().catch(() => 'Unknown error')
      throw new Error(`HTTP ${response.status}: ${errorMessage}`)
    }

    // Se a resposta estiver vazia (DELETE), retorna void
    if (response.status === 204 || response.headers.get('content-length') === '0') {
      return undefined as T
    }

    return response.json()
  }

  async get<T>(endpoint: string, config?: RequestInit): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'GET',
      ...config,
    })
  }

  async post<T>(endpoint: string, data?: unknown, config?: RequestInit): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
      ...config,
    })
  }

  async patch<T>(endpoint: string, data?: unknown, config?: RequestInit): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
      ...config,
    })
  }

  async put<T>(endpoint: string, data?: unknown, config?: RequestInit): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
      ...config,
    })
  }

  async delete<T>(endpoint: string, config?: RequestInit): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'DELETE',
      ...config,
    })
  }
}

export const api = new ApiClient()
