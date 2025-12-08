'use client'

import { useState } from 'react'
import { MessageSquare, Plus, Send, Mail, Smartphone, Clock, Edit, Trash2, Save } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { mockMessageTemplates, mockPatients } from '@/data/mockData'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Switch } from '@/components/ui/switch'
import { toast } from 'sonner'

const channelIcons = {
  whatsapp: Smartphone,
  sms: MessageSquare,
  email: Mail,
}

export function CommunicationsPage() {
  const [isSendMessageOpen, setIsSendMessageOpen] = useState(false)
  const [isNewTemplateOpen, setIsNewTemplateOpen] = useState(false)
  const [selectedTemplate, setSelectedTemplate] = useState<string>('')

  const handleSendMessage = () => {
    toast.success('Mensagem enviada com sucesso!')
    setIsSendMessageOpen(false)
  }

  const handleSaveTemplate = () => {
    toast.success('Modelo salvo com sucesso!')
    setIsNewTemplateOpen(false)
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
                    <Label>Nome do modelo</Label>
                    <Input placeholder="Ex: Lembrete 24h" />
                  </div>
                  <div className="space-y-2">
                    <Label>Canal</Label>
                    <Select>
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
                    <Label>Tipo</Label>
                    <Select>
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
                    <Label>Conteúdo</Label>
                    <Textarea
                      placeholder="Use {nome}, {data}, {hora} para personalizar"
                      className="min-h-[120px]"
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
                    <Label>Destinatário</Label>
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
                    <Label>Canal</Label>
                    <Select>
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
                    <Select value={selectedTemplate} onValueChange={setSelectedTemplate}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione um modelo (opcional)" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">Nenhum</SelectItem>
                        {mockMessageTemplates.map((t) => (
                          <SelectItem key={t.id} value={t.id}>
                            {t.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Mensagem</Label>
                    <Textarea
                      placeholder="Digite sua mensagem..."
                      className="min-h-[120px]"
                      defaultValue={
                        selectedTemplate
                          ? mockMessageTemplates.find((t) => t.id === selectedTemplate)?.content
                          : ''
                      }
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
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {mockMessageTemplates.map((template, index) => {
              const Icon = channelIcons[template.channel]
              return (
                <div
                  key={template.id}
                  className="bg-card rounded-xl border border-border p-5 animate-fade-in"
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
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-3">{template.content}</p>
                </div>
              )
            })}
          </div>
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
    </div>
  )
}
