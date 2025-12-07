import { api } from '@/services/api'

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterData {
  name: string
  email: string
  phone: string
  crp: string
  uf: string
  password: string
}

export interface AuthResponse {
  token: string
  user: {
    id: string
    name: string
    email: string
  }
}

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    return api.post('/auth/login', credentials)
  },

  async register(data: RegisterData): Promise<AuthResponse> {
    return api.post('/auth/register', data)
  },

  async forgotPassword(email: string): Promise<void> {
    return api.post('/auth/forgot-password', { email })
  },

  async resetPassword(token: string, password: string): Promise<void> {
    return api.post('/auth/reset-password', { token, password })
  },
}

