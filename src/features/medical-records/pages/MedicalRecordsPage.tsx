'use client'

import { useState, useMemo } from 'react'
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
import type { MedicalRecord, Patient } from '@/types'

// Mock data - em produção viria do json-server
const mockPatients: Patient[] = [
  {
    id: '1',
    name: 'Maria Santos',
    email: 'maria.santos@email.com',
    phone: '(11) 98765-4321',
    birthDate: '1990-05-15',
    cpf: '123.456.789-00',
    address: 'Rua das Flores, 123 - São Paulo, SP',
    emergencyContact: '(11) 91234-5678',
    createdAt: '2024-01-10',
    lastAppointment: '2024-12-05',
    status: 'active',
    consentAccepted: true,
    consentVersion: '1.2',
    consentDate: '2024-01-10',
  },
  {
    id: '2',
    name: 'João Pedro Oliveira',
    email: 'joao.oliveira@email.com',
    phone: '(11) 97654-3210',
    birthDate: '1985-08-22',
    cpf: '987.654.321-00',
    address: 'Av. Paulista, 1000 - São Paulo, SP',
    createdAt: '2024-02-15',
    lastAppointment: '2024-12-03',
    status: 'active',
    consentAccepted: true,
    consentVersion: '1.2',
    consentDate: '2024-02-15',
  },
  {
    id: '3',
    name: 'Carla Mendes',
    email: 'carla.mendes@email.com',
    phone: '(11) 96543-2109',
    birthDate: '1995-12-01',
    cpf: '456.789.123-00',
    createdAt: '2024-03-20',
    status: 'active',
    consentAccepted: false,
  },
  {
    id: '4',
    name: 'Roberto Almeida',
    email: 'roberto.almeida@email.com',
    phone: '(11) 95432-1098',
    birthDate: '1978-03-10',
    cpf: '789.123.456-00',
    createdAt: '2023-11-05',
    lastAppointment: '2024-11-28',
    status: 'inactive',
    consentAccepted: true,
    consentVersion: '1.1',
    consentDate: '2023-11-05',
  },
  {
    id: '5',
    name: 'Fernanda Costa',
    email: 'fernanda.costa@email.com',
    phone: '(11) 94321-0987',
    birthDate: '1992-07-18',
    cpf: '321.654.987-00',
    createdAt: '2024-06-01',
    lastAppointment: '2024-12-06',
    status: 'active',
    consentAccepted: true,
    consentVersion: '1.2',
    consentDate: '2024-06-01',
  },
  {
    id: '6',
    name: 'Lucas Ferreira',
    email: 'lucas.ferreira@email.com',
    phone: '(11) 93210-9876',
    birthDate: '1988-04-25',
    cpf: '654.321.987-00',
    address: 'Rua Augusta, 500 - São Paulo, SP',
    emergencyContact: '(11) 91111-2222',
    createdAt: '2024-04-10',
    lastAppointment: '2024-12-04',
    status: 'active',
    consentAccepted: true,
    consentVersion: '1.2',
    consentDate: '2024-04-10',
  },
  {
    id: '7',
    name: 'Ana Paula Rodrigues',
    email: 'ana.rodrigues@email.com',
    phone: '(11) 92109-8765',
    birthDate: '1993-09-12',
    cpf: '147.258.369-00',
    address: 'Av. Faria Lima, 2000 - São Paulo, SP',
    createdAt: '2024-05-15',
    lastAppointment: '2024-12-02',
    status: 'active',
    consentAccepted: true,
    consentVersion: '1.2',
    consentDate: '2024-05-15',
  },
  {
    id: '8',
    name: 'Pedro Henrique Souza',
    email: 'pedro.souza@email.com',
    phone: '(11) 91098-7654',
    birthDate: '1987-11-30',
    cpf: '258.369.147-00',
    address: 'Rua Oscar Freire, 800 - São Paulo, SP',
    createdAt: '2024-07-20',
    lastAppointment: '2024-12-01',
    status: 'active',
    consentAccepted: true,
    consentVersion: '1.2',
    consentDate: '2024-07-20',
  },
]

const mockMedicalRecords: MedicalRecord[] = [
  {
    id: '1',
    patientId: '1',
    date: '2024-12-05',
    category: 'evolucao',
    content:
      'Paciente relatou melhora significativa nos sintomas de ansiedade após início da medicação. Mantém prática regular de exercícios de respiração. Próxima sessão: continuar trabalho com técnicas de exposição gradual.',
    createdBy: 'Dra. Ana Carolina Silva',
    version: 1,
    attachments: [
      {
        id: '1',
        name: 'questionario_ansiedade.pdf',
        type: 'pdf',
        url: '#',
        uploadedAt: '2024-12-05T10:00:00',
      },
    ],
  },
  {
    id: '2',
    patientId: '1',
    date: '2024-11-28',
    category: 'evolucao',
    content:
      'Sessão focada em técnicas de reestruturação cognitiva. Paciente identificou pensamentos automáticos negativos relacionados ao trabalho. Tarefa de casa: registro de pensamentos.',
    createdBy: 'Dra. Ana Carolina Silva',
    version: 1,
  },
  {
    id: '3',
    patientId: '1',
    date: '2024-10-15',
    category: 'anamnese',
    content:
      'Anamnese inicial realizada. Paciente apresenta histórico de ansiedade generalizada há 3 anos. Relata episódios de pânico ocasionais. Uso de medicação controlada (Sertralina 50mg). Sem histórico familiar relevante.',
    createdBy: 'Dra. Ana Carolina Silva',
    version: 1,
  },
  {
    id: '4',
    patientId: '2',
    date: '2024-12-03',
    category: 'evolucao',
    content:
      'Primeira sessão de acompanhamento após férias. Paciente retornou com níveis de estresse elevados devido a demandas profissionais. Revisamos estratégias de gerenciamento de tempo.',
    createdBy: 'Dra. Ana Carolina Silva',
    version: 1,
  },
  {
    id: '5',
    patientId: '2',
    date: '2024-11-15',
    category: 'observacao',
    content:
      'Observação: Paciente chegou 15 minutos atrasado. Relatou dificuldades com transporte. Sugerido agendamento em horário mais flexível.',
    createdBy: 'Dra. Ana Carolina Silva',
    version: 1,
  },
  {
    id: '6',
    patientId: '3',
    date: '2024-11-20',
    category: 'avaliacao',
    content:
      'Avaliação psicológica completa realizada. Aplicados testes: BDI-II, BAI, GAD-7. Resultados indicam sintomas moderados de depressão e ansiedade. Plano de tratamento estabelecido.',
    createdBy: 'Dra. Ana Carolina Silva',
    version: 1,
    attachments: [
      {
        id: '2',
        name: 'resultados_avaliacao.pdf',
        type: 'pdf',
        url: '#',
        uploadedAt: '2024-11-20T14:30:00',
      },
    ],
  },
  {
    id: '7',
    patientId: '5',
    date: '2024-12-06',
    category: 'evolucao',
    content:
      'Sessão produtiva. Paciente demonstrou boa adesão ao tratamento. Trabalhamos técnicas de mindfulness. Próxima sessão focada em regulação emocional.',
    createdBy: 'Dra. Ana Carolina Silva',
    version: 1,
  },
  {
    id: '8',
    patientId: '6',
    date: '2024-12-04',
    category: 'evolucao',
    content:
      'Paciente apresentou progresso significativo no manejo de sintomas de ansiedade social. Trabalhamos exposição gradual em situações sociais. Relatou melhora na confiança.',
    createdBy: 'Dra. Ana Carolina Silva',
    version: 1,
  },
  {
    id: '9',
    patientId: '6',
    date: '2024-11-20',
    category: 'anamnese',
    content:
      'Anamnese inicial. Paciente relata ansiedade social desde adolescência. Evita situações sociais e apresenta sintomas físicos (sudorese, taquicardia) em contextos sociais.',
    createdBy: 'Dra. Ana Carolina Silva',
    version: 1,
  },
  {
    id: '10',
    patientId: '7',
    date: '2024-12-02',
    category: 'evolucao',
    content:
      'Sessão focada em luto e perda. Paciente está processando perda recente de familiar. Trabalhamos técnicas de aceitação e processamento emocional.',
    createdBy: 'Dra. Ana Carolina Silva',
    version: 1,
  },
  {
    id: '11',
    patientId: '7',
    date: '2024-11-18',
    category: 'avaliacao',
    content:
      'Avaliação inicial. Paciente apresenta sintomas de depressão reativa após perda. Escala PHQ-9 aplicada: pontuação 18 (depressão moderada).',
    createdBy: 'Dra. Ana Carolina Silva',
    version: 1,
  },
  {
    id: '12',
    patientId: '8',
    date: '2024-12-01',
    category: 'evolucao',
    content:
      'Paciente relatou melhora nos padrões de sono após implementação de higiene do sono. Redução de pensamentos ruminativos antes de dormir.',
    createdBy: 'Dra. Ana Carolina Silva',
    version: 1,
  },
  {
    id: '13',
    patientId: '8',
    date: '2024-11-10',
    category: 'anamnese',
    content:
      'Anamnese inicial. Paciente relata insônia crônica há 2 anos, associada a estresse profissional. Uso de medicação para sono (Zolpidem 10mg).',
    createdBy: 'Dra. Ana Carolina Silva',
    version: 1,
  },
  {
    id: '14',
    patientId: '10',
    date: '2024-11-29',
    category: 'evolucao',
    content:
      'Sessão de manutenção. Paciente mantém estabilidade emocional. Trabalhamos prevenção de recaída e estratégias de enfrentamento.',
    createdBy: 'Dra. Ana Carolina Silva',
    version: 1,
  },
  {
    id: '15',
    patientId: '10',
    date: '2024-10-15',
    category: 'avaliacao',
    content:
      'Avaliação de progresso. Comparação com avaliação inicial mostra melhora significativa. Redução de 60% nos sintomas de ansiedade.',
    createdBy: 'Dra. Ana Carolina Silva',
    version: 1,
    attachments: [
      {
        id: '3',
        name: 'comparativo_avaliacao.pdf',
        type: 'pdf',
        url: '#',
        uploadedAt: '2024-10-15T16:00:00',
      },
    ],
  },
]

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
  const [selectedRecord, setSelectedRecord] = useState<MedicalRecord | null>(null)
  const [viewMode, setViewMode] = useState<'list' | 'timeline'>('list')
  const [groupByPatient, setGroupByPatient] = useState(false)

  const filteredRecords = useMemo(() => {
    return mockMedicalRecords.filter((record) => {
      const patient = mockPatients.find((p) => p.id === record.patientId)
      const matchesSearch =
        patient?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.content.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesPatient = !selectedPatient || selectedPatient === 'all' || record.patientId === selectedPatient
      const matchesCategory = !selectedCategory || selectedCategory === 'all' || record.category === selectedCategory
      const matchesDate = !dateFilter || record.date === dateFilter

      return matchesSearch && matchesPatient && matchesCategory && matchesDate
    })
  }, [searchTerm, selectedPatient, selectedCategory, dateFilter])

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

  const stats = useMemo(() => {
    const total = mockMedicalRecords.length
    const byCategory = mockMedicalRecords.reduce((acc, record) => {
      const cat = record.category || 'outro'
      acc[cat] = (acc[cat] || 0) + 1
      return acc
    }, {} as Record<string, number>)
    const byPatient = mockMedicalRecords.reduce((acc, record) => {
      acc[record.patientId] = (acc[record.patientId] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    return { total, byCategory, byPatient }
  }, [])

  const handleNewRecord = () => {
    toast.success('Registro criado com sucesso!')
    setIsNewRecordOpen(false)
  }

  const handleExport = () => {
    toast.success('Exportando registros...')
    // Implementar exportação
  }

  const getPatientName = (patientId: string) => {
    return mockPatients.find((p) => p.id === patientId)?.name || 'Paciente desconhecido'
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
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione um paciente" />
                        </SelectTrigger>
                        <SelectContent>
                          {mockPatients.map((p) => (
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
                  <div className="space-y-2">
                    <Label>Categoria</Label>
                    <Select>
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
                {mockPatients.map((p) => (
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
        {groupByPatient && groupedRecords ? (
          Object.entries(groupedRecords).map(([patientId, records]) => (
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
                              {format(new Date(record.date), "dd 'de' MMMM 'de' yyyy", {
                                locale: ptBR,
                              })}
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
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedRecord(record)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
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
          filteredRecords
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
            .map((record) => {
              const patient = mockPatients.find((p) => p.id === record.patientId)
              return (
                <Card key={record.id} className="hover:shadow-md transition-shadow">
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
                            {format(new Date(record.date), "dd 'de' MMMM 'de' yyyy", {
                              locale: ptBR,
                            })}
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            {record.createdBy}
                          </div>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedRecord(record)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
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
                      {format(new Date(selectedRecord.date), "dd 'de' MMMM 'de' yyyy", {
                        locale: ptBR,
                      })}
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
    </div>
  )
}
