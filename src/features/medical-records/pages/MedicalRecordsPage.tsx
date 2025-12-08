'use client'

import { useState, useMemo, useEffect } from 'react'
import {
  Search,
  Plus,
  FileText,
  Paperclip,
  Clock,
  User,
  Calendar,
  Eye,
  Download,
  X,
  Edit,
  Trash2,
} from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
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
import { medicalRecordsService } from '../services/medicalRecordsService'
import { patientsService } from '../../patients/services/patientsService'
import type { MedicalRecord, Patient } from '@/types'
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationEllipsis,
} from '@/components/ui/pagination'

const categoryLabels: Record<string, string> = {
  evolucao: 'Evolução',
  anamnese: 'Anamnese',
  avaliacao: 'Avaliação',
  observacao: 'Observação',
  outro: 'Outro',
}

const categoryColors: Record<string, string> = {
  evolucao: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  anamnese: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  avaliacao: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
  observacao: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
  outro: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200',
}

export function MedicalRecordsPage() {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedPatient, setSelectedPatient] = useState<string>('')
  const [selectedCategory, setSelectedCategory] = useState<string>('')
  const [dateFilter, setDateFilter] = useState<string>('')
  const [isNewRecordOpen, setIsNewRecordOpen] = useState(false)
  const [isEditRecordOpen, setIsEditRecordOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [selectedRecord, setSelectedRecord] = useState<MedicalRecord | null>(null)
  const [recordToDelete, setRecordToDelete] = useState<MedicalRecord | null>(null)
  const [viewMode, setViewMode] = useState<'list' | 'timeline'>('list')
  const [groupByPatient, setGroupByPatient] = useState(false)
  const [records, setRecords] = useState<MedicalRecord[]>([])
  const [patients, setPatients] = useState<Patient[]>([])
  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10
  
  // Form states
  const [formData, setFormData] = useState({
    patientId: '',
    date: '',
    content: '',
    category: '' as 'evolucao' | 'anamnese' | 'avaliacao' | 'observacao' | 'outro' | '',
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [recordsData, patientsData] = await Promise.all([
        medicalRecordsService.list(),
        patientsService.list(),
      ])
      setRecords(recordsData)
      setPatients(patientsData)
    } catch (error) {
      console.error('Error loading data:', error)
      toast.error('Erro ao carregar dados')
    } finally {
      setLoading(false)
    }
  }

  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      const patient = patients.find((p) => p.id === record.patientId)
      const matchesSearch =
        patient?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.content.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesPatient = !selectedPatient || selectedPatient === 'all' || record.patientId === selectedPatient
      const matchesCategory = !selectedCategory || selectedCategory === 'all' || record.category === selectedCategory
      const matchesDate = !dateFilter || record.date === dateFilter

      return matchesSearch && matchesPatient && matchesCategory && matchesDate
    })
  }, [records, patients, searchTerm, selectedPatient, selectedCategory, dateFilter])

  const groupedRecords = useMemo(() => {
    if (!groupByPatient) return null

    const grouped: Record<string, MedicalRecord[]> = {}
    filteredRecords.forEach((record) => {
      if (!grouped[record.patientId]) {
        grouped[record.patientId] = []
      }
      grouped[record.patientId].push(record)
    })

    return grouped
  }, [filteredRecords, groupByPatient])

  const paginatedRecords = useMemo(() => {
    if (groupByPatient && groupedRecords) {
      // Para agrupamento, paginar os grupos
      const groups = Object.entries(groupedRecords)
      const startIndex = (currentPage - 1) * itemsPerPage
      const endIndex = startIndex + itemsPerPage
      const paginatedGroups = groups.slice(startIndex, endIndex)
      return Object.fromEntries(paginatedGroups)
    } else {
      // Para lista normal, paginar os registros
      const sortedRecords = [...filteredRecords].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      )
      const startIndex = (currentPage - 1) * itemsPerPage
      const endIndex = startIndex + itemsPerPage
      return sortedRecords.slice(startIndex, endIndex)
    }
  }, [filteredRecords, groupByPatient, groupedRecords, currentPage, itemsPerPage])

  const totalPages = useMemo(() => {
    if (groupByPatient && groupedRecords) {
      const total = Object.keys(groupedRecords).length
      return Math.max(1, Math.ceil(total / itemsPerPage))
    }
    const total = filteredRecords.length
    return Math.max(1, Math.ceil(total / itemsPerPage))
  }, [filteredRecords, groupByPatient, groupedRecords, itemsPerPage])

  useEffect(() => {
    setCurrentPage(1)
  }, [searchTerm, selectedPatient, selectedCategory, dateFilter, groupByPatient])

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

  const stats = useMemo(() => {
    const total = records.length
    const byCategory = records.reduce((acc, record) => {
      const cat = record.category || 'outro'
      acc[cat] = (acc[cat] || 0) + 1
      return acc
    }, {} as Record<string, number>)
    const byPatient = records.reduce((acc, record) => {
      acc[record.patientId] = (acc[record.patientId] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    return { total, byCategory, byPatient }
  }, [records])

  const handleNewRecord = async () => {
    try {
      await medicalRecordsService.create({
        patientId: formData.patientId,
        date: formData.date,
        content: formData.content,
        category: formData.category || undefined,
        createdBy: 'Dr. João Silva', // TODO: Pegar do contexto de autenticação
      })
      toast.success('Registro criado com sucesso!')
      setIsNewRecordOpen(false)
      resetForm()
      await loadData()
    } catch (error) {
      toast.error('Erro ao criar registro')
    }
  }

  const handleEditRecord = (record: MedicalRecord) => {
    setSelectedRecord(record)
    setFormData({
      patientId: record.patientId,
      date: record.date,
      content: record.content,
      category: record.category || '',
    })
    setIsEditRecordOpen(true)
  }

  const handleUpdateRecord = async () => {
    if (!selectedRecord) return
    
    try {
      await medicalRecordsService.update(selectedRecord.id, {
        content: formData.content,
        category: formData.category || undefined,
        date: formData.date,
      })
      toast.success('Registro atualizado com sucesso!')
      setIsEditRecordOpen(false)
      setSelectedRecord(null)
      resetForm()
      await loadData()
    } catch (error) {
      toast.error('Erro ao atualizar registro')
    }
  }

  const handleDeleteRecord = async () => {
    if (!recordToDelete) return
    
    try {
      await medicalRecordsService.delete(recordToDelete.id)
      toast.success('Registro excluído com sucesso!')
      setIsDeleteDialogOpen(false)
      setRecordToDelete(null)
      await loadData()
    } catch (error) {
      toast.error('Erro ao excluir registro')
    }
  }

  const resetForm = () => {
    setFormData({
      patientId: '',
      date: new Date().toISOString().split('T')[0],
      content: '',
      category: '',
    })
  }

  const handleExport = () => {
    toast.success('Exportando registros...')
    // Implementar exportação
  }

  const getPatientName = (patientId: string) => {
    return patients.find((p) => p.id === patientId)?.name || 'Paciente desconhecido'
  }

  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return 'Data não informada'
    const date = new Date(dateString)
    if (isNaN(date.getTime())) return 'Data inválida'
    return format(date, "dd 'de' MMMM 'de' yyyy", { locale: ptBR })
  }

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <PageHeader
        title="Prontuário Eletrônico"
        subtitle="Registros clínicos e evoluções dos pacientes"
        action={
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleExport} className="gap-2">
              <Download className="h-4 w-4" />
              Exportar
            </Button>
            <Dialog open={isNewRecordOpen} onOpenChange={setIsNewRecordOpen}>
              <DialogTrigger asChild>
                <Button className="btn-gradient gap-2">
                  <Plus className="h-4 w-4" />
                  Novo Registro
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Criar Novo Registro</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Paciente *</Label>
                      <Select
                        value={formData.patientId}
                        onValueChange={(value) => setFormData({ ...formData, patientId: value })}
                      >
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
                      <Input
                        type="date"
                        value={formData.date || new Date().toISOString().split('T')[0]}
                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Categoria</Label>
                    <Select
                      value={formData.category}
                      onValueChange={(value) =>
                        setFormData({ ...formData, category: value as typeof formData.category })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione a categoria" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="evolucao">Evolução</SelectItem>
                        <SelectItem value="anamnese">Anamnese</SelectItem>
                        <SelectItem value="avaliacao">Avaliação</SelectItem>
                        <SelectItem value="observacao">Observação</SelectItem>
                        <SelectItem value="outro">Outro</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Conteúdo *</Label>
                    <Textarea
                      placeholder="Descreva o registro clínico..."
                      className="min-h-[200px]"
                      value={formData.content}
                      onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Anexos</Label>
                    <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
                      <Paperclip className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                      <p className="text-sm text-muted-foreground">
                        Arraste arquivos aqui ou{' '}
                        <span className="text-primary cursor-pointer hover:underline">
                          clique para selecionar
                        </span>
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">PDF, JPG ou PNG até 10MB</p>
                    </div>
                  </div>
                  <Button onClick={handleNewRecord} className="w-full btn-gradient">
                    Salvar Registro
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
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total de Registros
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Evoluções</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.byCategory.evolucao || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Anamneses</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.byCategory.anamnese || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">Avaliações</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.byCategory.avaliacao || 0}</div>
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
                placeholder="Buscar por paciente ou conteúdo..."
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
              value={selectedCategory && selectedCategory !== 'all' ? selectedCategory : undefined} 
              onValueChange={(value) => setSelectedCategory(value === 'all' ? 'all' : value)}
            >
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Todas as categorias" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas as categorias</SelectItem>
                <SelectItem value="evolucao">Evolução</SelectItem>
                <SelectItem value="anamnese">Anamnese</SelectItem>
                <SelectItem value="avaliacao">Avaliação</SelectItem>
                <SelectItem value="observacao">Observação</SelectItem>
                <SelectItem value="outro">Outro</SelectItem>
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
              {(searchTerm || selectedPatient || selectedCategory || dateFilter) && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setSearchTerm('')
                    setSelectedPatient('all')
                    setSelectedCategory('all')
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

      {/* Lista de Registros */}
      <div className="space-y-4">
        {groupByPatient && paginatedRecords && typeof paginatedRecords === 'object' && !Array.isArray(paginatedRecords) ? (
          Object.entries(paginatedRecords).map(([patientId, records]) => (
            <Card key={patientId}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  {getPatientName(patientId)}
                  <Badge variant="secondary" className="ml-auto">
                    {records.length} registro{records.length !== 1 ? 's' : ''}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {records
                    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                    .map((record) => (
                      <div
                        key={record.id}
                        className="border-l-4 border-primary pl-4 py-2 space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-muted-foreground">
                              {formatDate(record.date)}
                            </span>
                            {record.category && (
                              <Badge
                                variant="outline"
                                className={categoryColors[record.category]}
                              >
                                {categoryLabels[record.category]}
                              </Badge>
                            )}
                          </div>
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEditRecord(record)}
                              className="h-8 w-8 p-0"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setRecordToDelete(record)
                                setIsDeleteDialogOpen(true)
                              }}
                              className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setSelectedRecord(record)}
                              className="h-8 w-8 p-0"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                        <p className="text-sm text-foreground line-clamp-2">{record.content}</p>
                        {record.attachments && record.attachments.length > 0 && (
                          <div className="flex gap-2">
                            {record.attachments.map((att) => (
                              <Badge key={att.id} variant="outline" className="gap-1">
                                <FileText className="h-3 w-3" />
                                {att.name}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          (Array.isArray(paginatedRecords) ? paginatedRecords : []).map((record) => {
              const patient = patients.find((p) => p.id === record.patientId)
              return (
                <Card key={record.id} className="card-hover animate-fade-in-up">
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4 text-muted-foreground" />
                            <span className="font-semibold">{patient?.name || 'Paciente'}</span>
                          </div>
                          {record.category && (
                            <Badge
                              variant="outline"
                              className={categoryColors[record.category]}
                            >
                              {categoryLabels[record.category]}
                            </Badge>
                          )}
                        </div>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            {formatDate(record.date)}
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            {record.createdBy}
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEditRecord(record)}
                          className="h-8 w-8 p-0"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setRecordToDelete(record)
                            setIsDeleteDialogOpen(true)
                          }}
                          className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedRecord(record)}
                          className="h-8 w-8 p-0"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <p className="text-foreground mb-3 line-clamp-3">{record.content}</p>
                    {record.attachments && record.attachments.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {record.attachments.map((att) => (
                          <Badge
                            key={att.id}
                            variant="outline"
                            className="gap-1 cursor-pointer hover:bg-accent"
                          >
                            <FileText className="h-3 w-3" />
                            {att.name}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              )
            })
        )}
      </div>

      {filteredRecords.length === 0 && (
        <Card>
          <CardContent className="pt-12 pb-12 text-center">
            <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">Nenhum registro encontrado</p>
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
      <Dialog open={!!selectedRecord} onOpenChange={() => setSelectedRecord(null)}>
        <DialogContent className="sm:max-w-3xl">
          {selectedRecord && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Detalhes do Registro
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-muted-foreground">Paciente</Label>
                    <p className="font-medium">{getPatientName(selectedRecord.patientId)}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Data</Label>
                    <p className="font-medium">
                      {formatDate(selectedRecord.date)}
                    </p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Categoria</Label>
                    {selectedRecord.category && (
                      <Badge
                        variant="outline"
                        className={categoryColors[selectedRecord.category]}
                      >
                        {categoryLabels[selectedRecord.category]}
                      </Badge>
                    )}
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Criado por</Label>
                    <p className="font-medium">{selectedRecord.createdBy}</p>
                  </div>
                </div>
                <div>
                  <Label className="text-muted-foreground">Conteúdo</Label>
                  <div className="mt-2 p-4 bg-muted rounded-lg">
                    <p className="text-sm whitespace-pre-wrap">{selectedRecord.content}</p>
                  </div>
                </div>
                {selectedRecord.attachments && selectedRecord.attachments.length > 0 && (
                  <div>
                    <Label className="text-muted-foreground">Anexos</Label>
                    <div className="mt-2 space-y-2">
                      {selectedRecord.attachments.map((att) => (
                        <div
                          key={att.id}
                          className="flex items-center justify-between p-3 border rounded-lg"
                        >
                          <div className="flex items-center gap-2">
                            <FileText className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm">{att.name}</span>
                          </div>
                          <Button variant="ghost" size="sm">
                            <Download className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Record Dialog */}
      <Dialog open={isEditRecordOpen} onOpenChange={setIsEditRecordOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Editar Registro</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Paciente *</Label>
                <Select
                  value={formData.patientId}
                  onValueChange={(value) => setFormData({ ...formData, patientId: value })}
                  disabled
                >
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
                <Input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Categoria</Label>
              <Select
                value={formData.category}
                onValueChange={(value) =>
                  setFormData({ ...formData, category: value as typeof formData.category })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione a categoria" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="evolucao">Evolução</SelectItem>
                  <SelectItem value="anamnese">Anamnese</SelectItem>
                  <SelectItem value="avaliacao">Avaliação</SelectItem>
                  <SelectItem value="observacao">Observação</SelectItem>
                  <SelectItem value="outro">Outro</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Conteúdo *</Label>
              <Textarea
                placeholder="Descreva o registro clínico..."
                className="min-h-[200px]"
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              />
            </div>
            <Button onClick={handleUpdateRecord} className="w-full btn-gradient">
              Atualizar Registro
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir este registro? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteRecord} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
