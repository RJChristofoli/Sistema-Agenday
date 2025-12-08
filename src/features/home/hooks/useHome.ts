'use client'

// Hook específico da feature Home
import { useState } from 'react'

export function useHome() {
  const [isLoading, setIsLoading] = useState(false)

  // Lógica específica da feature Home

  return {
    isLoading,
    setIsLoading,
  }
}

