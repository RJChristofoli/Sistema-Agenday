// Tipos específicos da feature Auth
export interface AuthState {
  isAuthenticated: boolean
  user: {
    id: string
    name: string
    email: string
    role: 'psicologo' | 'paciente'
  } | null
}

export interface AuthContextType {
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
  register: (data: RegisterData) => Promise<void>
  updateUser: (data: Partial<User>) => Promise<void>
}

