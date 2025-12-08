import { jsonServerClient } from '@/services/jsonServerClient'
import type { User, PasswordResetToken } from '@/types'

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterData {
  name: string
  email: string
  phone: string
  crp?: string
  uf?: string
  password: string
  role?: 'psicologo' | 'paciente'
}

export interface AuthResponse {
  token: string
  user: {
    id: string
    name: string
    email: string
    role: 'psicologo' | 'paciente'
  }
}

class AuthService {
  private readonly usersEndpoint = '/users'
  private readonly tokensEndpoint = '/passwordResetTokens'

  // Gerar token simples baseado no ID do usuário (para json-server)
  private generateToken(userId: string): string {
    return btoa(`${userId}:${Date.now()}`)
  }

  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      // Buscar usuário por email
      const users = await jsonServerClient.get<User[]>(`${this.usersEndpoint}?email=${credentials.email}`)
      
      if (users.length === 0) {
        throw new Error('Email ou senha incorretos')
      }

      const user = users[0]

      // Comparar senha (em texto simples para json-server)
      if (user.password !== credentials.password) {
        throw new Error('Email ou senha incorretos')
      }

      // Gerar token
      const token = this.generateToken(user.id)

      // Salvar token no localStorage
      if (typeof window !== 'undefined') {
        localStorage.setItem('token', token)
        localStorage.setItem('userId', user.id)
      }

      return {
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      }
    } catch (error) {
      console.error('Error in login:', error)
      throw error
    }
  }

  async register(data: RegisterData): Promise<AuthResponse> {
    try {
      // Verificar se email já existe
      const existingUsers = await jsonServerClient.get<User[]>(`${this.usersEndpoint}?email=${data.email}`)
      
      if (existingUsers.length > 0) {
        throw new Error('Email já cadastrado')
      }

      // Criar novo usuário
      const now = new Date().toISOString()
      const newUser: Omit<User, 'id'> = {
        email: data.email,
        password: data.password, // Em texto simples para json-server
        name: data.name,
        role: data.role || 'psicologo',
        phone: data.phone,
        crp: data.crp,
        uf: data.uf,
        createdAt: now,
        updatedAt: now,
      }

      const createdUser = await jsonServerClient.post<User>(this.usersEndpoint, newUser)

      // Fazer login automaticamente após registro
      return this.login({ email: data.email, password: data.password })
    } catch (error) {
      console.error('Error in register:', error)
      throw error
    }
  }

  async forgotPassword(email: string): Promise<void> {
    try {
      // Buscar usuário por email
      const users = await jsonServerClient.get<User[]>(`${this.usersEndpoint}?email=${email}`)
      
      if (users.length === 0) {
        // Não revelar que o email não existe por segurança
        return
      }

      const user = users[0]

      // Gerar token de reset
      const token = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
      const expiresAt = new Date()
      expiresAt.setHours(expiresAt.getHours() + 1) // Token válido por 1 hora

      const resetToken: Omit<PasswordResetToken, 'id'> = {
        userId: user.id,
        token,
        expiresAt: expiresAt.toISOString(),
        used: false,
        createdAt: new Date().toISOString(),
      }

      await jsonServerClient.post<PasswordResetToken>(this.tokensEndpoint, resetToken)

      // Em produção, enviar email com o token
      // Por enquanto, apenas logamos (para desenvolvimento)
      console.log('Password reset token:', token)
    } catch (error) {
      console.error('Error in forgotPassword:', error)
      throw error
    }
  }

  async resetPassword(token: string, password: string): Promise<void> {
    try {
      // Buscar token válido
      const tokens = await jsonServerClient.get<PasswordResetToken[]>(
        `${this.tokensEndpoint}?token=${token}&used=false`
      )

      if (tokens.length === 0) {
        throw new Error('Token inválido ou expirado')
      }

      const resetToken = tokens[0]

      // Verificar se token não expirou
      if (new Date(resetToken.expiresAt) < new Date()) {
        throw new Error('Token expirado')
      }

      // Atualizar senha do usuário
      await jsonServerClient.patch<User>(`${this.usersEndpoint}/${resetToken.userId}`, {
        password,
        updatedAt: new Date().toISOString(),
      })

      // Marcar token como usado
      await jsonServerClient.patch<PasswordResetToken>(`${this.tokensEndpoint}/${resetToken.id}`, {
        used: true,
      })
    } catch (error) {
      console.error('Error in resetPassword:', error)
      throw error
    }
  }

  async getCurrentUser(): Promise<User | null> {
    try {
      const userId = typeof window !== 'undefined' ? localStorage.getItem('userId') : null
      
      if (!userId) {
        return null
      }

      const user = await jsonServerClient.get<User>(`${this.usersEndpoint}/${userId}`)
      return user
    } catch (error) {
      console.error('Error getting current user:', error)
      return null
    }
  }

  async updateUser(userId: string, data: Partial<Omit<User, 'id' | 'password'>>): Promise<User> {
    try {
      const updatedData = {
        ...data,
        updatedAt: new Date().toISOString(),
      }
      return await jsonServerClient.patch<User>(`${this.usersEndpoint}/${userId}`, updatedData)
    } catch (error) {
      console.error('Error updating user:', error)
      throw error
    }
  }

  logout(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token')
      localStorage.removeItem('userId')
    }
  }
}

export const authService = new AuthService()

