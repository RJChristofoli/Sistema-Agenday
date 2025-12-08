'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { authService } from '@/features/auth/services/authService'
import type { User } from '@/types'
import { useRouter } from 'next/navigation'

interface AuthContextType {
  user: {
    id: string
    name: string
    email: string
    role: 'psicologo' | 'paciente'
    phone?: string
    crp?: string
    uf?: string
  } | null
  isAuthenticated: boolean
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  register: (data: {
    name: string
    email: string
    phone: string
    crp?: string
    uf?: string
    password: string
    role?: 'psicologo' | 'paciente'
  }) => Promise<void>
  updateUser: (data: Partial<Omit<User, 'id' | 'password'>>) => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthContextType['user']>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    // Verificar se há usuário logado ao carregar
    checkAuth()
  }, [])

  const checkAuth = async () => {
    try {
      setLoading(true)
      const currentUser = await authService.getCurrentUser()
      if (currentUser) {
        const userData = {
          id: currentUser.id,
          name: currentUser.name,
          email: currentUser.email,
          role: currentUser.role,
          phone: currentUser.phone,
          crp: currentUser.crp,
          uf: currentUser.uf,
        }
        setUser(userData)
        
        // Salvar user no localStorage para os helpers dos serviços
        if (typeof window !== 'undefined') {
          localStorage.setItem('user', JSON.stringify(userData))
        }
      } else {
        setUser(null)
        if (typeof window !== 'undefined') {
          localStorage.removeItem('user')
        }
      }
    } catch (error) {
      console.error('Error checking auth:', error)
      setUser(null)
      if (typeof window !== 'undefined') {
        localStorage.removeItem('user')
      }
    } finally {
      setLoading(false)
    }
  }

  const login = async (email: string, password: string) => {
    try {
      const response = await authService.login({ email, password })
      setUser(response.user)
      
      // Salvar user no localStorage para os helpers dos serviços
      if (typeof window !== 'undefined') {
        localStorage.setItem('user', JSON.stringify(response.user))
      }
      
      // Redirecionar baseado na role
      if (response.user.role === 'psicologo') {
        router.push('/dashboard')
      } else {
        router.push('/portal-paciente/dashboard')
      }
    } catch (error) {
      console.error('Login error:', error)
      throw error
    }
  }

  const logout = () => {
    authService.logout()
    setUser(null)
    if (typeof window !== 'undefined') {
      localStorage.removeItem('user')
    }
    router.push('/login')
  }

  const register = async (data: {
    name: string
    email: string
    phone: string
    crp?: string
    uf?: string
    password: string
    role?: 'psicologo' | 'paciente'
  }) => {
    try {
      const response = await authService.register(data)
      setUser(response.user)
      
      // Salvar user no localStorage para os helpers dos serviços
      if (typeof window !== 'undefined') {
        localStorage.setItem('user', JSON.stringify(response.user))
      }
      
      // Redirecionar baseado na role
      if (response.user.role === 'psicologo') {
        router.push('/dashboard')
      } else {
        router.push('/portal-paciente/dashboard')
      }
    } catch (error) {
      console.error('Register error:', error)
      throw error
    }
  }

  const updateUser = async (data: Partial<Omit<User, 'id' | 'password'>>) => {
    if (!user) throw new Error('User not authenticated')
    
    try {
      const updatedUser = await authService.updateUser(user.id, data)
      setUser({
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        phone: updatedUser.phone,
        crp: updatedUser.crp,
        uf: updatedUser.uf,
      })
    } catch (error) {
      console.error('Update user error:', error)
      throw error
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        loading,
        login,
        logout,
        register,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
