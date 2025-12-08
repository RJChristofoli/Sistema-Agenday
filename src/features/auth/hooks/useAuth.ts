'use client'

import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

export function useAuth() {
  const router = useRouter()

  const logout = () => {
    // Limpar tokens/sessão (quando implementar autenticação real)
    // localStorage.removeItem('token')
    // sessionStorage.clear()
    
    toast.success('Logout realizado com sucesso!')
    router.push('/login')
  }

  return {
    logout,
  }
}

