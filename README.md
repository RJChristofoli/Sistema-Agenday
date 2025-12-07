# Sistema Agenday

Sistema de agendamento moderno e eficiente construído com React, Next.js 14 e TypeScript.

## 🚀 Tecnologias

- **Next.js 14** - Framework React com App Router
- **TypeScript** - Tipagem estática
- **Tailwind CSS** - Estilização utilitária
- **ESLint** - Linting de código

## 📁 Arquitetura do Projeto

O projeto segue uma arquitetura limpa e escalável:

```
src/
├── app/                    # App Router do Next.js 14
│   ├── layout.tsx         # Layout raiz
│   └── page.tsx           # Página inicial
├── components/             # Componentes React
│   └── ui/                # Componentes de UI reutilizáveis
│       ├── Button.tsx
│       └── index.ts
├── lib/                   # Utilitários e helpers
│   └── utils.ts
├── hooks/                 # Custom React Hooks
│   ├── useLocalStorage.ts
│   └── index.ts
├── services/              # Serviços e integrações com API
│   └── api.ts
├── types/                 # Definições de tipos TypeScript
│   └── index.ts
├── constants/             # Constantes da aplicação
│   └── index.ts
└── styles/                # Estilos globais
    └── globals.css
```

## 🛠️ Instalação

### Pré-requisitos

- Node.js 18+ instalado
- npm ou yarn

### Passos para instalação

1. **Instale as dependências:**

```bash
npm install
```

ou

```bash
yarn install
```

### Dependências do Projeto

#### Dependências de Produção:
- `react` (^18.2.0) - Biblioteca React
- `react-dom` (^18.2.0) - React DOM
- `next` (^14.0.4) - Framework Next.js
- `clsx` (^2.0.0) - Utilitário para classes condicionais
- `tailwind-merge` (^2.2.0) - Merge de classes Tailwind

#### Dependências de Desenvolvimento:
- `@types/node` (^20.10.6) - Tipos TypeScript para Node.js
- `@types/react` (^18.2.45) - Tipos TypeScript para React
- `@types/react-dom` (^18.2.18) - Tipos TypeScript para React DOM
- `typescript` (^5.3.3) - Compilador TypeScript
- `eslint` (^8.56.0) - Linter JavaScript/TypeScript
- `eslint-config-next` (^14.0.4) - Configuração ESLint para Next.js
- `tailwindcss` (^3.4.0) - Framework CSS utilitário
- `postcss` (^8.4.32) - Processador CSS
- `autoprefixer` (^10.4.16) - Plugin PostCSS para autoprefixer

## 🎯 Scripts Disponíveis

```bash
# Desenvolvimento
npm run dev          # Inicia servidor de desenvolvimento na porta 3000

# Build
npm run build        # Cria build de produção

# Produção
npm start            # Inicia servidor de produção

# Linting
npm run lint         # Executa ESLint

# Type Checking
npm run type-check   # Verifica tipos TypeScript sem compilar
```

## 📝 Estrutura de Pastas Detalhada

### `/src/app`
Contém as rotas e layouts usando o App Router do Next.js 14. Cada pasta representa uma rota.

### `/src/components`
Componentes React reutilizáveis organizados por categoria:
- `ui/` - Componentes de interface básicos (Button, Input, etc.)

### `/src/lib`
Funções utilitárias e helpers que podem ser usados em toda a aplicação.

### `/src/hooks`
Custom hooks React para lógica reutilizável.

### `/src/services`
Serviços para comunicação com APIs externas e lógica de negócio.

### `/src/types`
Definições de tipos TypeScript compartilhados.

### `/src/constants`
Constantes da aplicação (rotas, endpoints, etc.).

### `/src/styles`
Estilos globais e configurações CSS.

## 🔧 Configuração

### Variáveis de Ambiente

Crie um arquivo `.env.local` na raiz do projeto:

```env
NEXT_PUBLIC_API_URL=http://localhost:3000/api
```

### Path Aliases

O projeto está configurado com path aliases para facilitar imports:

```typescript
import { Button } from '@/components/ui'
import { api } from '@/services/api'
import { useLocalStorage } from '@/hooks'
import type { BaseEntity } from '@/types'
```

## 🎨 Estilização

O projeto utiliza Tailwind CSS para estilização. Os estilos globais estão em `src/styles/globals.css`.

## 📚 Próximos Passos

1. Configure suas variáveis de ambiente
2. Adicione suas rotas em `src/app`
3. Crie seus componentes em `src/components`
4. Configure seus serviços de API em `src/services`
5. Defina seus tipos em `src/types`

## 🤝 Contribuindo

1. Crie uma branch para sua feature
2. Faça commit das suas mudanças
3. Abra um Pull Request

## 📄 Licença

Este projeto é privado.

