'use client'

import { useState, useMemo } from 'react'
import {
  Search,
  Plus,
  DollarSign,
  Calendar,
  Eye,
  Download,
  X,
  User,
  CreditCard,
  Wallet,
  TrendingUp,
  FileText,
} from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { toast } from 'sonner'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale/pt-BR'
import { useFinancial } from '../hooks/useFinancial'
import { patientsService } from '../../patients/services/patientsService'
import { useEffect } from 'react'
import type { Payment, Patient } from '@/types'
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

const methodColors: Record<string, string> = {
  pix: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  card: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  cash: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
  transfer: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
}

const statusLabels: Record<string, string> = {
  completed: 'Concluído',
  pending: 'Pendente',
  cancelled: 'Cancelado',
}

const statusColors: Record<string, string> = {
  completed: 'bg-success/10 text-success border-success/20',
  pending: 'bg-warning/10 text-warning border-warning/20',
  cancelled: 'bg-destructive/10 text-destructive border-destructive/20',
}

export function FinancialPage() {
  const { payments, loading, stats, addPayment } = useFinancial()
  const [patients, setPatients] = useState<Patient[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedPatient, setSelectedPatient] = useState<string>('')
  const [selectedMethod, setSelectedMethod] = useState<string>('')
  const [selectedStatus, setSelectedStatus] = useState<string>('')
  const [dateFilter, setDateFilter] = useState<string>('')
  const [isNewPaymentOpen, setIsNewPaymentOpen] = useState(false)
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null)
  const [groupByPatient, setGroupByPatient] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

  useEffect(() => {
    loadPatients()
  }, [])

  const loadPatients = async () => {
    try {
      const data = await patientsService.list()
      setPatients(data)
    } catch (error) {
      console.error('Error loading patients:', error)
    }
  }

  const filteredPayments = useMemo(() => {
    return payments.filter((payment) => {
      const matchesSearch = !searchTerm || payment.patientName.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesPatient = !selectedPatient || selectedPatient === 'all' || payment.patientId === selectedPatient
      const matchesMethod = !selectedMethod || selectedMethod === 'all' || payment.method === selectedMethod
      const matchesStatus = !selectedStatus || selectedStatus === 'all' || payment.status === selectedStatus
      const matchesDate = !dateFilter || payment.date === dateFilter

      return matchesSearch && matchesPatient && matchesMethod && matchesStatus && matchesDate
    })
  }, [payments, searchTerm, selectedPatient, selectedMethod, selectedStatus, dateFilter])

  const groupedPayments = useMemo(() => {
    if (!groupByPatient) return null

    const grouped: Record<string, Payment[]> = {}
    filteredPayments.forEach((payment) => {
      if (!grouped[payment.patientId]) {
        grouped[payment.patientId] = []
      }
      grouped[payment.patientId].push(payment)
    })

    return grouped
  }, [filteredPayments, groupByPatient])

  const paginatedPayments = useMemo(() => {
    if (groupByPatient && groupedPayments) {
      // Para agrupamento, paginar os grupos
      const groups = Object.entries(groupedPayments)
      const startIndex = (currentPage - 1) * itemsPerPage
      const endIndex = startIndex + itemsPerPage
      const paginatedGroups = groups.slice(startIndex, endIndex)
      return Object.fromEntries(paginatedGroups)
    } else {
      // Para lista normal, paginar os pagamentos
      const sortedPayments = [...filteredPayments].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      )
      const startIndex = (currentPage - 1) * itemsPerPage
      const endIndex = startIndex + itemsPerPage
      return sortedPayments.slice(startIndex, endIndex)
    }
  }, [filteredPayments, groupByPatient, groupedPayments, currentPage, itemsPerPage])

  const totalPages = useMemo(() => {
    if (groupByPatient && groupedPayments) {
      const total = Object.keys(groupedPayments).length
      return Math.max(1, Math.ceil(total / itemsPerPage))
    }
    const total = filteredPayments.length
    return Math.max(1, Math.ceil(total / itemsPerPage))
  }, [filteredPayments, groupByPatient, groupedPayments, itemsPerPage])

  useEffect(() => {
    setCurrentPage(1)
  }, [searchTerm, selectedPatient, selectedMethod, selectedStatus, dateFilter, groupByPatient])

  // Garantir que currentPage não exceda totalPages
  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages)
    }
  }, [totalPages, currentPage])

  const getPageNumbers = (current: number, total: number) => {
    const delta = 2 // Número de páginas a mostrar de cada lado da página atual
    const range = []
    const rangeWithDots = []

    for (let i = 1; i <= total; i++) {
      if (i === 1 || i === total || (i >= current - delta && i <= current + delta)) {
        range.push(i)
      }
    }

    let l: number | null = null
    for (const i of range) {
      if (l) {
        if (i - l === 2) {
          rangeWithDots.push(l + 1)
        } else if (i - l !== 1) {
          rangeWithDots.push('ellipsis')
        }
      }
      rangeWithDots.push(i)
      l = i
    }

    return rangeWithDots
  }

  const currentMonthRevenue = useMemo(() => {
    const now = new Date()
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
    return stats.monthly.find((m) => m.month === currentMonth)?.amount || 0
  }, [stats.monthly])

  const pendingPayments = useMemo(() => {
    return stats.byStatus.pending?.amount || 0
  }, [stats.byStatus])

  const handleNewPayment = async () => {
    try {
      // Aqui você implementaria a lógica de criação
      toast.success('Pagamento criado com sucesso!')
      setIsNewPaymentOpen(false)
    } catch (error) {
      toast.error('Erro ao criar pagamento')
    }
  }

  const handleExport = () => {
    toast.success('Exportando pagamentos...')
    // Implementar exportação
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value)
  }

  if (loading) {
    return (
      <div className="p-6 lg:p-8">
        <PageHeader title="Financeiro" subtitle="Gestão de pagamentos e receitas" />
        <div className="flex items-center justify-center h-64">
          <p className="text-muted-foreground">Carregando...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <PageHeader
        title="Financeiro"
        subtitle="Gestão de pagamentos e receitas"
        action={
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleExport} className="gap-2">
              <Download className="h-4 w-4" />
              Exportar
            </Button>
            <Dialog open={isNewPaymentOpen} onOpenChange={setIsNewPaymentOpen}>
              <DialogTrigger asChild>
                <Button className="btn-gradient gap-2">
                  <Plus className="h-4 w-4" />
                  Novo Pagamento
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Registrar Novo Pagamento</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Paciente *</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione um paciente" />
                        </SelectTrigger>
                        <SelectContent>
                          {patients.map((p) => (
                            <SelectItem key={p.id} value={p.id}>
                              {p.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Data *</Label>
                      <Input type="date" defaultValue={new Date().toISOString().split('T')[0]} />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Valor *</Label>
                      <Input type="number" placeholder="0.00" step="0.01" />
                    </div>
                    <div className="space-y-2">
                      <Label>Método de Pagamento *</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione o método" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pix">PIX</SelectItem>
                          <SelectItem value="card">Cartão</SelectItem>
                          <SelectItem value="cash">Dinheiro</SelectItem>
                          <SelectItem value="transfer">Transferência</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Status *</Label>
                    <Select defaultValue="completed">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="completed">Concluído</SelectItem>
                        <SelectItem value="pending">Pendente</SelectItem>
                        <SelectItem value="cancelled">Cancelado</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button onClick={handleNewPayment} className="w-full btn-gradient">
                    Registrar Pagamento
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        }
      />

      {/* Estatísticas */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Receita Total</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(stats.total)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Receita do Mês</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(currentMonthRevenue)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Pendentes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(pendingPayments)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total de Pagamentos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{payments.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filtros */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="Buscar por paciente..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select
              value={selectedPatient && selectedPatient !== 'all' ? selectedPatient : undefined}
              onValueChange={(value) => setSelectedPatient(value === 'all' ? 'all' : value)}
            >
              <SelectTrigger className="w-full sm:w-[200px]">
                <SelectValue placeholder="Todos os pacientes" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os pacientes</SelectItem>
                {patients.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={selectedMethod && selectedMethod !== 'all' ? selectedMethod : undefined}
              onValueChange={(value) => setSelectedMethod(value === 'all' ? 'all' : value)}
            >
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Todos os métodos" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os métodos</SelectItem>
                <SelectItem value="pix">PIX</SelectItem>
                <SelectItem value="card">Cartão</SelectItem>
                <SelectItem value="cash">Dinheiro</SelectItem>
                <SelectItem value="transfer">Transferência</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={selectedStatus && selectedStatus !== 'all' ? selectedStatus : undefined}
              onValueChange={(value) => setSelectedStatus(value === 'all' ? 'all' : value)}
            >
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Todos os status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os status</SelectItem>
                <SelectItem value="completed">Concluído</SelectItem>
                <SelectItem value="pending">Pendente</SelectItem>
                <SelectItem value="cancelled">Cancelado</SelectItem>
              </SelectContent>
            </Select>
            <Input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full sm:w-[180px]"
              placeholder="Filtrar por data"
            />
            <div className="flex gap-2">
              <Button
                variant={groupByPatient ? 'default' : 'outline'}
                onClick={() => setGroupByPatient(!groupByPatient)}
                size="sm"
              >
                <User className="h-4 w-4 mr-2" />
                Agrupar
              </Button>
              {(searchTerm || selectedPatient || selectedMethod || selectedStatus || dateFilter) && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setSearchTerm('')
                    setSelectedPatient('')
                    setSelectedMethod('')
                    setSelectedStatus('')
                    setDateFilter('')
                  }}
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Lista de Pagamentos */}
      <div className="space-y-4">
        {groupByPatient && paginatedPayments && typeof paginatedPayments === 'object' && !Array.isArray(paginatedPayments) ? (
          Object.entries(paginatedPayments).map(([patientId, patientPayments]) => {
            const patient = patients.find((p) => p.id === patientId)
            const total = patientPayments.reduce((sum, p) => sum + (p.status === 'completed' ? p.amount : 0), 0)
            return (
              <Card key={patientId} className="animate-fade-in-up">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5" />
                    {patient?.name || 'Paciente desconhecido'}
                    <Badge variant="secondary" className="ml-auto">
                      {patientPayments.length} pagamento{patientPayments.length !== 1 ? 's' : ''}
                    </Badge>
                    <Badge variant="outline" className="text-success">
                      Total: {formatCurrency(total)}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {patientPayments
                      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                      .map((payment) => (
                        <div
                          key={payment.id}
                          className="border-l-4 border-primary pl-4 py-2 space-y-2"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="text-sm text-muted-foreground">
                                {format(new Date(payment.date), "dd 'de' MMMM 'de' yyyy", {
                                  locale: ptBR,
                                })}
                              </span>
                              <Badge variant="outline" className={methodColors[payment.method]}>
                                {methodLabels[payment.method]}
                              </Badge>
                              <Badge variant="outline" className={statusColors[payment.status]}>
                                {statusLabels[payment.status]}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-foreground">
                                {formatCurrency(payment.amount)}
                              </span>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setSelectedPayment(payment)}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                </CardContent>
              </Card>
            )
          })
        ) : (
          (Array.isArray(paginatedPayments) ? paginatedPayments : []).map((payment) => (
              <Card key={payment.id} className="card-hover animate-fade-in-up">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-muted-foreground" />
                          <span className="font-semibold">{payment.patientName}</span>
                        </div>
                        <Badge variant="outline" className={methodColors[payment.method]}>
                          {methodLabels[payment.method]}
                        </Badge>
                        <Badge variant="outline" className={statusColors[payment.status]}>
                          {statusLabels[payment.status]}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {format(new Date(payment.date), "dd 'de' MMMM 'de' yyyy", {
                            locale: ptBR,
                          })}
                        </div>
                        {payment.appointmentId && (
                          <div className="flex items-center gap-1">
                            <FileText className="h-4 w-4" />
                            Consulta #{payment.appointmentId}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-foreground">
                        {formatCurrency(payment.amount)}
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedPayment(payment)}
                        className="mt-2"
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        Detalhes
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
        )}
      </div>

      {filteredPayments.length === 0 && (
        <Card>
          <CardContent className="pt-12 pb-12 text-center">
            <DollarSign className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">Nenhum pagamento encontrado</p>
          </CardContent>
        </Card>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-6 flex justify-center">
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  href="#"
                  onClick={(e) => {
                    e.preventDefault()
                    if (currentPage > 1) setCurrentPage(currentPage - 1)
                  }}
                  className={currentPage === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                />
              </PaginationItem>
              {getPageNumbers(currentPage, totalPages).map((page, index) => {
                if (page === 'ellipsis') {
                  return (
                    <PaginationItem key={`ellipsis-${index}`}>
                      <PaginationEllipsis />
                    </PaginationItem>
                  )
                }
                return (
                  <PaginationItem key={page}>
                    <PaginationLink
                      href="#"
                      onClick={(e) => {
                        e.preventDefault()
                        setCurrentPage(page as number)
                      }}
                      isActive={currentPage === page}
                      className="cursor-pointer"
                    >
                      {page}
                    </PaginationLink>
                  </PaginationItem>
                )
              })}
              <PaginationItem>
                <PaginationNext
                  href="#"
                  onClick={(e) => {
                    e.preventDefault()
                    if (currentPage < totalPages) setCurrentPage(currentPage + 1)
                  }}
                  className={currentPage === totalPages ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}

      {/* Modal de Detalhes */}
      <Dialog open={!!selectedPayment} onOpenChange={() => setSelectedPayment(null)}>
        <DialogContent className="sm:max-w-3xl">
          {selectedPayment && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Detalhes do Pagamento
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-muted-foreground">Paciente</Label>
                    <p className="font-medium">{selectedPayment.patientName}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Data</Label>
                    <p className="font-medium">
                      {format(new Date(selectedPayment.date), "dd 'de' MMMM 'de' yyyy", {
                        locale: ptBR,
                      })}
                    </p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Valor</Label>
                    <p className="font-medium text-2xl">{formatCurrency(selectedPayment.amount)}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Método</Label>
                    <Badge variant="outline" className={methodColors[selectedPayment.method]}>
                      {methodLabels[selectedPayment.method]}
                    </Badge>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Status</Label>
                    <Badge variant="outline" className={statusColors[selectedPayment.status]}>
                      {statusLabels[selectedPayment.status]}
                    </Badge>
                  </div>
                  {selectedPayment.appointmentId && (
                    <div>
                      <Label className="text-muted-foreground">Consulta</Label>
                      <p className="font-medium">#{selectedPayment.appointmentId}</p>
                    </div>
                  )}
                  <div>
                    <Label className="text-muted-foreground">Recibo Gerado</Label>
                    <p className="font-medium">
                      {selectedPayment.receiptGenerated ? 'Sim' : 'Não'}
                    </p>
                  </div>
                </div>
                {selectedPayment.receiptGenerated && (
                  <div className="pt-4 border-t">
                    <Button variant="outline" className="w-full gap-2">
                      <Download className="h-4 w-4" />
                      Baixar Recibo
                    </Button>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
