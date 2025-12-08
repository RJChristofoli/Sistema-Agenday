# Sistema Agenday

Sistema completo de gestão clínica para psicólogos, desenvolvido com Next.js 14, TypeScript e Tailwind CSS. O Agenday oferece uma solução integrada para agendamento de consultas, gestão de pacientes, prontuários eletrônicos, controle financeiro e comunicação com pacientes.

## 📋 Índice

- [Sobre o Projeto](#sobre-o-projeto)
- [Funcionalidades](#funcionalidades)
- [Tecnologias](#tecnologias)
- [Pré-requisitos](#pré-requisitos)
- [Instalação](#instalação)
- [Configuração](#configuração)
- [Scripts Disponíveis](#scripts-disponíveis)
- [Estrutura do Projeto](#estrutura-do-projeto)
- [Rotas e Navegação](#rotas-e-navegação)
- [Autenticação e Roles](#autenticação-e-roles)
- [JSON Server](#json-server)
- [Desenvolvimento](#desenvolvimento)
- [Contribuindo](#contribuindo)

## 🎯 Sobre o Projeto

O **Sistema Agenday** é uma plataforma web moderna desenvolvida para psicólogos gerenciarem suas práticas clínicas de forma eficiente. O sistema oferece dois portais distintos:

- **Portal do Psicólogo**: Dashboard completo com todas as funcionalidades de gestão
- **Portal do Paciente**: Interface simplificada para pacientes agendarem consultas e visualizarem seus dados

## ✨ Funcionalidades

### Portal do Psicólogo

- **Dashboard**: Visão geral com estatísticas, consultas do dia e notificações
- **Agenda**: Gerenciamento completo de consultas (agendar, editar, cancelar)
- **Pacientes**: Cadastro e gestão de pacientes
- **Prontuário Eletrônico**: Registro de anamneses, evoluções e observações
- **Financeiro**: Controle de pagamentos, recibos e relatórios financeiros
- **Teleconsulta**: Agendamento e gestão de consultas online com links de videoconferência
- **Comunicações**: Envio de mensagens e templates para pacientes
- **Relatórios**: Geração de relatórios e estatísticas
- **Configurações**: Personalização do sistema e perfil profissional
- **Notificações**: Central de notificações do sistema

### Portal do Paciente

- **Dashboard**: Visão geral das próximas consultas
- **Agendar Consulta**: Sistema de agendamento online
- **Minhas Consultas**: Lista de consultas agendadas
- **Histórico**: Histórico de consultas realizadas
- **Recibos**: Visualização e download de recibos de pagamento

### Autenticação

- Login e registro de usuários
- Recuperação de senha
- Redefinição de senha
- Proteção de rotas por role (psicólogo/paciente)

## 🚀 Tecnologias

### Core
- **Next.js 14** - Framework React com App Router
- **TypeScript** - Tipagem estática
- **React 18** - Biblioteca UI

### Estilização
- **Tailwind CSS** - Framework CSS utilitário
- **Radix UI** - Componentes acessíveis e sem estilo
- **Lucide React** - Ícones
- **next-themes** - Suporte a tema claro/escuro

### Formulários e Validação
- **React Hook Form** - Gerenciamento de formulários
- **Zod** - Validação de schemas
- **@hookform/resolvers** - Integração Zod + React Hook Form

### Data e Gráficos
- **date-fns** - Manipulação de datas
- **Recharts** - Gráficos e visualizações

### Outras Bibliotecas
- **Sonner** - Sistema de notificações toast
- **TanStack Query** - Gerenciamento de estado do servidor
- **JSON Server** - API mock para desenvolvimento

## 📦 Pré-requisitos

- **Node.js** 18+ instalado
- **npm** ou **yarn**
- **Git** (opcional, para clonar o repositório)

## 🔧 Instalação

1. **Clone o repositório** (ou baixe o projeto):
```bash
git clone <url-do-repositorio>
cd Sistema-Agenday
```

2. **Instale as dependências**:
```bash
npm install
```

ou

```bash
yarn install
```

3. **Configure as variáveis de ambiente** (veja seção [Configuração](#configuração))

4. **Inicie o JSON Server** (em um terminal separado):
```bash
npm run json-server
```

5. **Inicie o servidor de desenvolvimento**:
```bash
npm run dev
```

6. **Acesse a aplicação**:
```
http://localhost:3000
```

## ⚙️ Configuração

### Variáveis de Ambiente

Crie um arquivo `.env.local` na raiz do projeto:

```env
# API
NEXT_PUBLIC_API_URL=http://localhost:3001

# JSON Server
JSON_SERVER_PORT=3001
```

### Path Aliases

O projeto utiliza path aliases configurados no `tsconfig.json`:

```typescript
// Features
import { DashboardPage } from '@/features/dashboard'
import { useAgenda } from '@/features/agenda/hooks'

// Componentes
import { Button } from '@/components/ui'
import { Sidebar } from '@/components/layout'

// Utilitários
import { formatDate } from '@/lib/utils'
import { useAuth } from '@/contexts/AuthContext'

// Tipos
import type { Appointment } from '@/types'
```

## 📜 Scripts Disponíveis

```bash
# Desenvolvimento
npm run dev          # Inicia servidor de desenvolvimento (porta 3000)

# Build e Produção
npm run build        # Cria build de produção otimizado
npm start            # Inicia servidor de produção

# Qualidade de Código
npm run lint         # Executa ESLint
npm run type-check   # Verifica tipos TypeScript sem compilar

# JSON Server
npm run json-server  # Inicia JSON Server na porta 3001
```

## 📁 Estrutura do Projeto

```
Sistema-Agenday/
├── src/
│   ├── app/                    # App Router do Next.js 14
│   │   ├── (dashboard)/       # Route Group - Portal Psicólogo
│   │   │   ├── agenda/
│   │   │   ├── pacientes/
│   │   │   ├── prontuario/
│   │   │   ├── financeiro/
│   │   │   ├── teleconsulta/
│   │   │   ├── comunicacoes/
│   │   │   ├── relatorios/
│   │   │   ├── configuracoes/
│   │   │   ├── notificacoes/
│   │   │   └── dashboard/
│   │   ├── portal-paciente/   # Portal do Paciente
│   │   │   ├── dashboard/
│   │   │   ├── agendar/
│   │   │   ├── consultas/
│   │   │   ├── historico/
│   │   │   └── recibos/
│   │   ├── login/             # Autenticação
│   │   ├── cadastro/
│   │   ├── recuperar-senha/
│   │   └── reset-password/
│   │
│   ├── features/              # Features/Páginas específicas
│   │   ├── agenda/
│   │   ├── auth/
│   │   ├── dashboard/
│   │   ├── patients/
│   │   ├── financial/
│   │   ├── medical-records/
│   │   ├── teleconsultation/
│   │   ├── communications/
│   │   ├── reports/
│   │   ├── settings/
│   │   ├── notifications/
│   │   └── patient-portal/
│   │
│   ├── components/            # Componentes reutilizáveis
│   │   ├── ui/               # Componentes de UI (shadcn/ui)
│   │   ├── layout/           # Componentes de layout
│   │   └── auth/             # Componentes de autenticação
│   │
│   ├── contexts/             # React Contexts
│   │   ├── AuthContext.tsx
│   │   └── SidebarContext.tsx
│   │
│   ├── services/             # Serviços gerais
│   │   ├── api.ts
│   │   └── jsonServerClient.ts
│   │
│   ├── hooks/                # Custom Hooks gerais
│   ├── lib/                  # Utilitários
│   ├── types/                # Tipos TypeScript
│   ├── constants/            # Constantes
│   └── styles/               # Estilos globais
│
├── db.json                   # Banco de dados JSON Server
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── next.config.js
```

## 🗺️ Rotas e Navegação

### Rotas Públicas
- `/` - Página inicial
- `/login` - Login
- `/cadastro` - Registro de usuário
- `/recuperar-senha` - Recuperação de senha
- `/reset-password` - Redefinição de senha (com token)

### Portal do Psicólogo (`/dashboard`)
- `/dashboard` - Dashboard principal
- `/agenda` - Gestão de consultas
- `/pacientes` - Gestão de pacientes
- `/prontuario` - Prontuário eletrônico
- `/financeiro` - Controle financeiro
- `/teleconsulta` - Teleconsultas
- `/comunicacoes` - Comunicação com pacientes
- `/relatorios` - Relatórios e estatísticas
- `/configuracoes` - Configurações
- `/notificacoes` - Central de notificações

### Portal do Paciente (`/portal-paciente`)
- `/portal-paciente/dashboard` - Dashboard do paciente
- `/portal-paciente/agendar` - Agendar consulta
- `/portal-paciente/consultas` - Minhas consultas
- `/portal-paciente/historico` - Histórico de consultas
- `/portal-paciente/recibos` - Recibos de pagamento

## 🔐 Autenticação e Roles

O sistema possui dois tipos de usuários:

### Psicólogo (`role: 'psicologo'`)
- Acesso completo ao sistema
- Pode gerenciar pacientes, consultas, prontuários e finanças
- Acesso ao portal do psicólogo

### Paciente (`role: 'paciente'`)
- Acesso limitado ao portal do paciente
- Pode agendar consultas e visualizar seus próprios dados
- Não tem acesso ao portal do psicólogo

### Proteção de Rotas

As rotas são protegidas usando o componente `ProtectedRoute`:

```typescript
// Exemplo: Rota protegida para psicólogos
<ProtectedRoute requiredRole="psicologo">
  <DashboardPage />
</ProtectedRoute>

// Exemplo: Rota protegida para pacientes
<ProtectedRoute requiredRole="paciente">
  <PatientDashboardPage />
</ProtectedRoute>
```

## 🗄️ JSON Server

O projeto utiliza JSON Server como API mock para desenvolvimento. O arquivo `db.json` contém todos os dados.

### Iniciar JSON Server

```bash
npm run json-server
```

O servidor será iniciado em `http://localhost:3001`

### Estrutura do db.json

```json
{
  "users": [...],
  "appointments": [...],
  "patients": [...],
  "payments": [...],
  "medicalRecords": [...],
  "notifications": [...],
  "templates": [...]
}
```

### Endpoints Disponíveis

- `GET /users` - Listar usuários
- `GET /appointments` - Listar consultas
- `GET /patients` - Listar pacientes
- `POST /appointments` - Criar consulta
- `PUT /appointments/:id` - Atualizar consulta
- `DELETE /appointments/:id` - Deletar consulta

## 💻 Desenvolvimento

### Arquitetura

O projeto segue uma **arquitetura baseada em features**, onde cada funcionalidade é isolada em sua própria pasta dentro de `src/features/`.

### Estrutura de uma Feature

```
features/
└── agenda/
    ├── components/      # Componentes específicos
    ├── pages/          # Páginas da feature
    ├── hooks/          # Custom hooks
    ├── services/       # Serviços/API
    ├── types/          # Tipos TypeScript
    ├── constants/      # Constantes
    └── index.ts        # Exportações públicas
```

### Criando uma Nova Feature

1. Crie a pasta da feature em `src/features/[nome-feature]`
2. Crie a estrutura de pastas (components, pages, hooks, services, etc.)
3. Crie o arquivo `index.ts` para exportações públicas
4. Crie a rota em `src/app/[rota]/page.tsx`
5. Importe e use a feature na rota

### Componentes UI

O projeto utiliza componentes do [shadcn/ui](https://ui.shadcn.com/), que são baseados em Radix UI e Tailwind CSS. Todos os componentes estão em `src/components/ui/`.

### Tema

O sistema suporta tema claro e escuro usando `next-themes`. O toggle de tema está disponível no `HeadBar`.

## 🤝 Contribuindo

1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/MinhaFeature`)
3. Commit suas mudanças (`git commit -m 'Adiciona MinhaFeature'`)
4. Push para a branch (`git push origin feature/MinhaFeature`)
5. Abra um Pull Request

## 📝 Licença

Este projeto é privado e de uso exclusivo.

## 📞 Suporte

Para dúvidas ou problemas, abra uma issue no repositório ou entre em contato com a equipe de desenvolvimento.

---

Desenvolvido com ❤️ usando Next.js, TypeScript e Tailwind CSS
