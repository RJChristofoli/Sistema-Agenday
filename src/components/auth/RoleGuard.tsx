'use client'

import { useAuth } from '@/contexts/AuthContext'

interface RoleGuardProps {
  children: React.ReactNode
  allowedRoles: ('psicologo' | 'paciente')[]
  fallback?: React.ReactNode
}

export function RoleGuard({ children, allowedRoles, fallback = null }: RoleGuardProps) {
  const { user } = useAuth()

  if (!user || !allowedRoles.includes(user.role)) {
    return <>{fallback}</>
  }

  return <>{children}</>
}
