'use client'

import { useState, useEffect } from 'react'
import { MessageSquare, Plus, Send, Mail, Smartphone, Clock, Edit, Trash2, Save } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { communicationsService } from '../services/communicationsService'
import { patientsService } from '../../patients/services/patientsService'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Switch } from '@/components/ui/switch'
import { toast } from 'sonner'
import type { MessageTemplate, Patient } from '@/types'

const channelIcons = {
  whatsapp: Smartphone,
  sms: MessageSquare,
  email: Mail,
}

export function CommunicationsPage() {
  const [isSendMessageOpen, setIsSendMessageOpen] = useState(false)
  const [isNewTemplateOpen, setIsNewTemplateOpen] = useState(false)
  const [isEditTemplateOpen, setIsEditTemplateOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [selectedTemplate, setSelectedTemplate] = useState<string>('')
  const [templateToDelete, setTemplateToDelete] = useState<MessageTemplate | null>(null)
  const [templates, setTemplates] = useState<MessageTemplate[]>([])
  const [patients, setPatients] = useState<Patient[]>([])
  const [loading, setLoading] = useState(true)
  
  // Form states
  const [templateForm, setTemplateForm] = useState({
    name: '',
    content: '',
    channel: '' as 'whatsapp' | 'sms' | 'email' | '',
    type: '' as 'reminder' | 'confirmation' | 'cancellation' | 'custom' | '',
  })
  
  const [messageForm, setMessageForm] = useState({
    patientId: '',
    channel: '' as 'whatsapp' | 'sms' | 'email' | '',
    templateId: '',
    message: '',
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [templatesData, patientsData] = await Promise.all([
        communicationsService.list(),
        patientsService.list(),
      ])
      setTemplates(templatesData)
      setPatients(patientsData)
    } catch (error) {
      console.error('Error loading data:', error)
      toast.error('Erro ao carregar dados')
    } finally {
      setLoading(false)
    }
  }

  const handleSendMessage = async () => {
    try {
      // TODO: Implementar envio de mensagem
      toast.success('Mensagem enviada com sucesso!')
      setIsSendMessageOpen(false)
      resetMessageForm()
    } catch (error) {
      toast.error('Erro ao enviar mensagem')
    }
  }

  const handleSaveTemplate = async () => {
    try {
      if (templateForm.name && templateForm.content && templateForm.channel && templateForm.type) {
        await communicationsService.create({
          name: templateForm.name,
          content: templateForm.content,
          channel: templateForm.channel,
          type: templateForm.type,
        })
        toast.success('Modelo salvo com sucesso!')
        setIsNewTemplateOpen(false)
        resetTemplateForm()
        await loadData()
      } else {
        toast.error('Preencha todos os campos obrigatórios')
      }
    } catch (error) {
      toast.error('Erro ao salvar modelo')
    }
  }

  const handleEditTemplate = (template: MessageTemplate) => {
    setTemplateForm({
      name: template.name,
      content: template.content,
      channel: template.channel,
      type: template.type,
    })
    setSelectedTemplate(template.id)
    setIsEditTemplateOpen(true)
  }

  const handleUpdateTemplate = async () => {
    if (!selectedTemplate) return
    
    try {
      await communicationsService.update(selectedTemplate, {
        name: templateForm.name,
        content: templateForm.content,
        channel: templateForm.channel,
        type: templateForm.type,
      })
      toast.success('Modelo atualizado com sucesso!')
      setIsEditTemplateOpen(false)
      setSelectedTemplate('')
      resetTemplateForm()
      await loadData()
    } catch (error) {
      toast.error('Erro ao atualizar modelo')
    }
  }

  const handleDeleteTemplate = async () => {
    if (!templateToDelete) return
    
    try {
      await communicationsService.delete(templateToDelete.id)
      toast.success('Modelo excluído com sucesso!')
      setIsDeleteDialogOpen(false)
      setTemplateToDelete(null)
      await loadData()
    } catch (error) {
      toast.error('Erro ao excluir modelo')
    }
  }

  const resetTemplateForm = () => {
    setTemplateForm({
      name: '',
      content: '',
      channel: '',
      type: '',
    })
  }

  const resetMessageForm = () => {
    setMessageForm({
      patientId: '',
      channel: '',
      templateId: '',
      message: '',
    })
    setSelectedTemplate('')
  }

  return (
    <div className="p-6 lg:p-8">
      <PageHeader
        title="Comunicações"
        subtitle="Mensagens e lembretes para pacientes"
        action={
          <div className="flex gap-2">
            <Dialog open={isNewTemplateOpen} onOpenChange={setIsNewTemplateOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" className="gap-2">
                  <Plus className="h-4 w-4" />
                  Novo Modelo
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Criar Modelo de Mensagem</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>Nome do modelo *</Label>
                    <Input
                      placeholder="Ex: Lembrete 24h"
                      value={templateForm.name}
                      onChange={(e) => setTemplateForm({ ...templateForm, name: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Canal *</Label>
                    <Select
                      value={templateForm.channel}
                      onValueChange={(value) =>
                        setTemplateForm({ ...templateForm, channel: value as typeof templateForm.channel })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o canal" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="whatsapp">WhatsApp</SelectItem>
                        <SelectItem value="sms">SMS</SelectItem>
                        <SelectItem value="email">E-mail</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Tipo *</Label>
                    <Select
                      value={templateForm.type}
                      onValueChange={(value) =>
                        setTemplateForm({ ...templateForm, type: value as typeof templateForm.type })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Tipo de mensagem" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="reminder">Lembrete</SelectItem>
                        <SelectItem value="confirmation">Confirmação</SelectItem>
                        <SelectItem value="cancellation">Cancelamento</SelectItem>
                        <SelectItem value="custom">Personalizado</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Conteúdo *</Label>
                    <Textarea
                      placeholder="Use {nome}, {data}, {hora} para personalizar"
                      className="min-h-[120px]"
                      value={templateForm.content}
                      onChange={(e) => setTemplateForm({ ...templateForm, content: e.target.value })}
                    />
                    <p className="text-xs text-muted-foreground">
                      Variáveis disponíveis: {'{nome}'}, {'{data}'}, {'{hora}'}, {'{profissional}'}
                    </p>
                  </div>
                  <Button onClick={handleSaveTemplate} className="w-full btn-gradient gap-2">
                    <Save className="h-4 w-4" />
                    Salvar Modelo
                  </Button>
                </div>
              </DialogContent>
            </Dialog>

            <Dialog open={isSendMessageOpen} onOpenChange={setIsSendMessageOpen}>
              <DialogTrigger asChild>
                <Button className="btn-gradient gap-2">
                  <Send className="h-4 w-4" />
                  Enviar Mensagem
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Enviar Comunicado</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>Destinatário *</Label>
                    <Select
                      value={messageForm.patientId}
                      onValueChange={(value) => setMessageForm({ ...messageForm, patientId: value })}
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
                    <Label>Canal *</Label>
                    <Select
                      value={messageForm.channel}
                      onValueChange={(value) =>
                        setMessageForm({ ...messageForm, channel: value as typeof messageForm.channel })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o canal" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="whatsapp">WhatsApp</SelectItem>
                        <SelectItem value="sms">SMS</SelectItem>
                        <SelectItem value="email">E-mail</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Usar modelo</Label>
                    <Select
                      value={messageForm.templateId || 'none'}
                      onValueChange={(value) => {
                        const templateId = value === 'none' ? '' : value
                        setMessageForm({ ...messageForm, templateId })
                        setSelectedTemplate(templateId)
                        if (value && value !== 'none') {
                          const template = templates.find((t) => t.id === value)
                          if (template) {
                            setMessageForm({ ...messageForm, templateId, message: template.content })
                          }
                        } else {
                          setMessageForm({ ...messageForm, templateId: '', message: messageForm.message })
                        }
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione um modelo (opcional)" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Nenhum</SelectItem>
                        {templates.map((t) => (
                          <SelectItem key={t.id} value={t.id}>
                            {t.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Mensagem *</Label>
                    <Textarea
                      placeholder="Digite sua mensagem..."
                      className="min-h-[120px]"
                      value={messageForm.message}
                      onChange={(e) => setMessageForm({ ...messageForm, message: e.target.value })}
                    />
                  </div>
                  <Button 
                    type="button"
                    onClick={handleSendMessage} 
                    className="w-full btn-gradient gap-2"
                  >
                    <Send className="h-4 w-4" />
                    Enviar
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        }
      />

      <Tabs defaultValue="templates" className="space-y-6">
        <TabsList>
          <TabsTrigger value="templates">Modelos</TabsTrigger>
          <TabsTrigger value="reminders">Lembretes</TabsTrigger>
          <TabsTrigger value="settings">Configurações</TabsTrigger>
        </TabsList>

        <TabsContent value="templates" className="space-y-4 animate-fade-in">
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Carregando modelos...</div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {templates.map((template, index) => {
                const Icon = channelIcons[template.channel]
                return (
                  <div
                    key={template.id}
                    className="bg-card rounded-xl border border-border p-5 animate-fade-in card-hover"
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-primary/10">
                          <Icon className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <h3 className="font-semibold text-foreground">{template.name}</h3>
                          <span className="text-xs text-muted-foreground capitalize">{template.type}</span>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleEditTemplate(template)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive"
                          onClick={() => {
                            setTemplateToDelete(template)
                            setIsDeleteDialogOpen(true)
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-3">{template.content}</p>
                  </div>
                )
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="reminders" className="animate-fade-in">
          <div className="bg-card rounded-xl border border-border p-6">
            <h3 className="font-semibold text-foreground mb-6">Lembretes Automáticos</h3>

            <div className="space-y-6">
              <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="p-2 rounded-lg bg-info/10">
                    <Clock className="h-5 w-5 text-info" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">Lembrete 24h antes</p>
                    <p className="text-sm text-muted-foreground">WhatsApp + E-mail</p>
                  </div>
                </div>
                <Switch defaultChecked />
              </div>

              <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="p-2 rounded-lg bg-warning/10">
                    <Clock className="h-5 w-5 text-warning" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">Lembrete 1h antes</p>
                    <p className="text-sm text-muted-foreground">WhatsApp</p>
                  </div>
                </div>
                <Switch defaultChecked />
              </div>

              <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="p-2 rounded-lg bg-success/10">
                    <MessageSquare className="h-5 w-5 text-success" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">Confirmação de agendamento</p>
                    <p className="text-sm text-muted-foreground">E-mail</p>
                  </div>
                </div>
                <Switch defaultChecked />
              </div>

              <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="p-2 rounded-lg bg-destructive/10">
                    <MessageSquare className="h-5 w-5 text-destructive" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">Aviso de cancelamento</p>
                    <p className="text-sm text-muted-foreground">WhatsApp + E-mail</p>
                  </div>
                </div>
                <Switch defaultChecked />
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="settings" className="animate-fade-in">
          <div className="bg-card rounded-xl border border-border p-6">
            <h3 className="font-semibold text-foreground mb-6">Configurações de Canais</h3>

            <div className="space-y-6">
              <div className="p-4 border border-border rounded-lg">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 rounded-lg bg-success/10">
                    <Smartphone className="h-5 w-5 text-success" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">WhatsApp</p>
                    <p className="text-sm text-muted-foreground">Conectado</p>
                  </div>
                </div>
                <Button variant="outline" size="sm">
                  Reconectar
                </Button>
              </div>

              <div className="p-4 border border-border rounded-lg">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 rounded-lg bg-info/10">
                    <Mail className="h-5 w-5 text-info" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">E-mail</p>
                    <p className="text-sm text-muted-foreground">ana.silva@agenday.com</p>
                  </div>
                </div>
                <Button variant="outline" size="sm">
                  Configurar SMTP
                </Button>
              </div>

              <div className="p-4 border border-border rounded-lg">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 rounded-lg bg-muted">
                    <MessageSquare className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">SMS</p>
                    <p className="text-sm text-muted-foreground">Não configurado</p>
                  </div>
                </div>
                <Button variant="outline" size="sm">
                  Configurar
                </Button>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* Edit Template Dialog */}
      <Dialog open={isEditTemplateOpen} onOpenChange={setIsEditTemplateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Modelo de Mensagem</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Nome do modelo *</Label>
              <Input
                placeholder="Ex: Lembrete 24h"
                value={templateForm.name}
                onChange={(e) => setTemplateForm({ ...templateForm, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Canal *</Label>
              <Select
                value={templateForm.channel}
                onValueChange={(value) =>
                  setTemplateForm({ ...templateForm, channel: value as typeof templateForm.channel })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o canal" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="whatsapp">WhatsApp</SelectItem>
                  <SelectItem value="sms">SMS</SelectItem>
                  <SelectItem value="email">E-mail</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Tipo *</Label>
              <Select
                value={templateForm.type}
                onValueChange={(value) =>
                  setTemplateForm({ ...templateForm, type: value as typeof templateForm.type })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Tipo de mensagem" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="reminder">Lembrete</SelectItem>
                  <SelectItem value="confirmation">Confirmação</SelectItem>
                  <SelectItem value="cancellation">Cancelamento</SelectItem>
                  <SelectItem value="custom">Personalizado</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Conteúdo *</Label>
              <Textarea
                placeholder="Use {nome}, {data}, {hora} para personalizar"
                className="min-h-[120px]"
                value={templateForm.content}
                onChange={(e) => setTemplateForm({ ...templateForm, content: e.target.value })}
              />
              <p className="text-xs text-muted-foreground">
                Variáveis disponíveis: {'{nome}'}, {'{data}'}, {'{hora}'}, {'{profissional}'}
              </p>
            </div>
            <Button onClick={handleUpdateTemplate} className="w-full btn-gradient gap-2">
              <Save className="h-4 w-4" />
              Atualizar Modelo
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
              Tem certeza que deseja excluir o modelo <strong>{templateToDelete?.name}</strong>? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteTemplate} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
