'use client'

import { useState, useEffect, useMemo } from 'react'
import { financialService, type PaymentStats } from '../services/financialService'
import type { Payment } from '@/types'

export function useFinancial() {
  const [payments, setPayments] = useState<Payment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadPayments()
  }, [])

  const loadPayments = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await financialService.list()
      setPayments(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar pagamentos')
      console.error('Error loading payments:', err)
    } finally {
      setLoading(false)
    }
  }

  const addPayment = async (payment: Omit<Payment, 'id'>) => {
    try {
      const newPayment = await financialService.create(payment)
      setPayments((prev) => [...prev, newPayment])
      return newPayment
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao criar pagamento')
      throw err
    }
  }

  const stats: PaymentStats = useMemo(() => {
    return financialService.calculateStats(payments)
  }, [payments])

  return {
    payments,
    loading,
    error,
    stats,
    addPayment,
    refresh: loadPayments,
  }
}
