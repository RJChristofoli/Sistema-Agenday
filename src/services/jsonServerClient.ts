/**
 * Cliente HTTP base para comunicação com o json-server
 * Segue padrão de Clean Architecture
 */

const JSON_SERVER_URL = process.env.NEXT_PUBLIC_JSON_SERVER_URL || 'http://localhost:3001'

export interface RequestConfig {
  headers?: Record<string, string>
  params?: Record<string, string | number | boolean>
}

class JsonServerClient {
  private baseURL: string

  constructor(baseURL: string = JSON_SERVER_URL) {
    this.baseURL = baseURL
  }

  private buildURL(endpoint: string, params?: Record<string, string | number | boolean>): string {
    const url = new URL(`${this.baseURL}${endpoint}`)
    
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        url.searchParams.append(key, String(value))
      })
    }
    
    return url.toString()
  }

  private async request<T>(
    endpoint: string,
    config: RequestInit & { params?: Record<string, string | number | boolean> } = {}
  ): Promise<T> {
    const { params, ...fetchConfig } = config
    const url = this.buildURL(endpoint, params)

    const defaultHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
    }

    const response = await fetch(url, {
      ...fetchConfig,
      headers: {
        ...defaultHeaders,
        ...fetchConfig.headers,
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

  async get<T>(endpoint: string, config?: RequestConfig): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'GET',
      ...config,
    })
  }

  async post<T>(endpoint: string, data?: unknown, config?: RequestConfig): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
      ...config,
    })
  }

  async patch<T>(endpoint: string, data?: unknown, config?: RequestConfig): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
      ...config,
    })
  }

  async put<T>(endpoint: string, data?: unknown, config?: RequestConfig): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
      ...config,
    })
  }

  async delete<T>(endpoint: string, config?: RequestConfig): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'DELETE',
      ...config,
    })
  }
}

export const jsonServerClient = new JsonServerClient()
