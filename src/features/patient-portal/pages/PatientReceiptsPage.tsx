'use client'

import { useState, useEffect, useMemo } from 'react'
import { FileText, Download, Calendar, DollarSign, Filter } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { StatusBadge } from '@/components/ui/status-badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useAuth } from '@/contexts/AuthContext'
import { financialService } from '@/features/financial/services/financialService'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale/pt-BR'
import type { Payment } from '@/types'
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationEllipsis,
} from '@/components/ui/pagination'

const methodLabels: Record<string, string> = {
  pix: 'PIX',
  card: 'Cartão',
  cash: 'Dinheiro',
  transfer: 'Transferência',
}

const statusLabels: Record<string, string> = {
  completed: 'Concluído',
  pending: 'Pendente',
  cancelled: 'Cancelado',
}

function getPageNumbers(current: number, total: number): (number | 'ellipsis')[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1)
  }

  if (current <= 3) {
    return [1, 2, 3, 4, 'ellipsis', total]
  }

  if (current >= total - 2) {
    return [1, 'ellipsis', total - 3, total - 2, total - 1, total]
  }

  return [1, 'ellipsis', current - 1, current, current + 1, 'ellipsis', total]
}

export function PatientReceiptsPage() {
  const { user } = useAuth()
  const [payments, setPayments] = useState<Payment[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [dateFilter, setDateFilter] = useState<string>('')
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

  useEffect(() => {
    loadPayments()
  }, [])

  useEffect(() => {
    setCurrentPage(1)
  }, [statusFilter, dateFilter])

  const loadPayments = async () => {
    try {
      setLoading(true)
      const allPayments = await financialService.list()
      
      // Filtrar apenas pagamentos do paciente logado
      const patientPayments = allPayments.filter((payment) => {
        return payment.patientName?.toLowerCase() === user?.name?.toLowerCase() ||
          payment.patientName?.toLowerCase() === user?.email?.toLowerCase()
      })
      
      setPayments(patientPayments)
    } catch (error) {
      console.error('Error loading payments:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredPayments = useMemo(() => {
    let filtered = [...payments]

    if (statusFilter && statusFilter !== 'all') {
      filtered = filtered.filter((payment) => payment.status === statusFilter)
    }

    if (dateFilter) {
      filtered = filtered.filter((payment) => payment.date === dateFilter)
    }

    return filtered.sort((a, b) => {
      const dateA = new Date(a.date)
      const dateB = new Date(b.date)
      return dateB.getTime() - dateA.getTime()
    })
  }, [payments, statusFilter, dateFilter])

  const totalPages = Math.max(1, Math.ceil(filteredPayments.length / itemsPerPage))
  
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages)
    }
  }, [totalPages, currentPage])

  const paginatedPayments = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage
    const end = start + itemsPerPage
    return filteredPayments.slice(start, end)
  }, [filteredPayments, currentPage, itemsPerPage])

  const handleDownloadReceipt = (payment: Payment) => {
    // Simular download de recibo
    const receiptContent = `
      RECIBO DE PAGAMENTO
      
      Paciente: ${payment.patientName}
      Valor: R$ ${payment.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
      Método: ${methodLabels[payment.method]}
      Data: ${format(new Date(payment.date), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
      Status: ${statusLabels[payment.status]}
      
      ID do Pagamento: ${payment.id}
    `
    
    const blob = new Blob([receiptContent], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `recibo-${payment.id}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  if (loading) {
    return (
      <div className="p-6 lg:p-8">
        <div className="text-center py-12">
          <p className="text-muted-foreground">Carregando...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        title="Meus Recibos"
        subtitle="Visualize e baixe seus recibos de pagamento"
      />

      {/* Filtros */}
      <div className="mb-6 flex gap-4 items-end flex-wrap">
        <div className="flex-1 max-w-xs">
          <label className="text-sm font-medium text-foreground mb-2 block">Status</label>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Todos os status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os status</SelectItem>
              <SelectItem value="completed">Concluído</SelectItem>
              <SelectItem value="pending">Pendente</SelectItem>
              <SelectItem value="cancelled">Cancelado</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex-1 max-w-xs">
          <label className="text-sm font-medium text-foreground mb-2 block">Data</label>
          <Input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            placeholder="Filtrar por data"
          />
        </div>
      </div>

      {/* Lista de Recibos */}
      {paginatedPayments.length === 0 ? (
        <div className="bg-card rounded-xl border border-border p-12 text-center">
          <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">Nenhum recibo encontrado</p>
        </div>
      ) : (
        <>
          <div className="space-y-4 mb-6">
            {paginatedPayments.map((payment) => (
              <div
                key={payment.id}
                className="bg-card rounded-xl border border-border p-6 hover:shadow-md transition-shadow card-hover animate-fade-in-up"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="w-12 h-12 rounded-lg bg-success/10 flex items-center justify-center">
                      <DollarSign className="h-6 w-6 text-success" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-foreground">
                          R$ {payment.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </h3>
                        <StatusBadge status={payment.status} />
                      </div>
                      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-3">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {format(new Date(payment.date), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                        </span>
                        <span>Método: {methodLabels[payment.method]}</span>
                      </div>
                      {payment.appointmentId && (
                        <p className="text-sm text-muted-foreground">
                          Consulta: {payment.appointmentId}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {payment.status === 'completed' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDownloadReceipt(payment)}
                        className="gap-2"
                      >
                        <Download className="h-4 w-4" />
                        Baixar
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Paginação */}
          {totalPages > 1 && (
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                    className={currentPage === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                  />
                </PaginationItem>
                {getPageNumbers(currentPage, totalPages).map((page, index) => (
                  <PaginationItem key={index}>
                    {page === 'ellipsis' ? (
                      <PaginationEllipsis />
                    ) : (
                      <PaginationLink
                        onClick={() => setCurrentPage(page)}
                        isActive={currentPage === page}
                        className="cursor-pointer"
                      >
                        {page}
                      </PaginationLink>
                    )}
                  </PaginationItem>
                ))}
                <PaginationItem>
                  <PaginationNext
                    onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                    className={currentPage === totalPages ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          )}
        </>
      )}
    </div>
  )
}
