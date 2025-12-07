# Sistema Agenday

Sistema de agendamento moderno e eficiente construído com React, Next.js 14 e TypeScript.

## 🚀 Tecnologias

- **Next.js 14** - Framework React com App Router
- **TypeScript** - Tipagem estática
- **Tailwind CSS** - Estilização utilitária
- **ESLint** - Linting de código

## 📁 Arquitetura do Projeto

O projeto segue uma **arquitetura baseada em features** (Feature-Based Architecture), separando claramente o que é específico de cada feature do que é geral e reutilizável:

```
src/
├── app/                    # App Router do Next.js 14 (rotas)
│   ├── layout.tsx         # Layout raiz
│   └── page.tsx           # Página inicial (usa features)
│
├── features/               # 🎯 Features/Páginas com código específico
│   └── home/              # Exemplo: Feature Home
│       ├── components/    # Componentes específicos da feature
│       │   ├── WelcomeCard.tsx
│       │   └── index.ts
│       ├── pages/         # Páginas da feature
│       │   └── HomePage.tsx
│       ├── hooks/         # Hooks específicos da feature
│       │   ├── useHome.ts
│       │   └── index.ts
│       ├── services/      # Serviços específicos da feature
│       │   ├── homeService.ts
│       │   └── index.ts
│       ├── types/         # Tipos específicos da feature
│       │   └── index.ts
│       ├── constants/     # Constantes específicas da feature
│       │   └── index.ts
│       └── index.ts       # Exportações públicas da feature
│
├── components/             # Componentes gerais/reutilizáveis
│   └── ui/                # Componentes de UI reutilizáveis
│       ├── Button.tsx
│       └── index.ts
│
├── lib/                   # Utilitários e helpers gerais
│   └── utils.ts
│
├── hooks/                 # Custom React Hooks gerais
│   ├── useLocalStorage.ts
│   └── index.ts
│
├── services/              # Serviços gerais (API base, etc.)
│   └── api.ts
│
├── types/                 # Definições de tipos TypeScript gerais
│   └── index.ts
│
├── constants/             # Constantes gerais da aplicação
│   └── index.ts
│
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

### `/src/app` - Rotas do Next.js
Contém as rotas e layouts usando o App Router do Next.js 14. Cada pasta representa uma rota. As páginas devem importar e usar componentes das features.

### `/src/features` - Features Específicas ⭐
**Esta é a pasta principal para desenvolvimento!** Cada feature contém tudo que é específico dela:
- `components/` - Componentes usados apenas nesta feature
- `pages/` - Páginas da feature
- `hooks/` - Hooks específicos da feature
- `services/` - Serviços/API específicos da feature
- `types/` - Tipos TypeScript específicos
- `constants/` - Constantes específicas
- `index.ts` - Exportações públicas (API da feature)

**Exemplo de uso:**
```typescript
// src/app/page.tsx
import { HomePage } from '@/features/home'

export default function Home() {
  return <HomePage />
}
```

### `/src/components` - Componentes Gerais
Componentes React reutilizáveis que podem ser usados em múltiplas features:
- `ui/` - Componentes de interface básicos (Button, Input, Card, etc.)

### `/src/lib` - Utilitários Gerais
Funções utilitárias e helpers que podem ser usados em toda a aplicação (formatação, validação, etc.).

### `/src/hooks` - Hooks Gerais
Custom hooks React para lógica reutilizável em múltiplas features.

### `/src/services` - Serviços Gerais
Serviços base para comunicação com APIs (cliente HTTP, configurações, etc.).

### `/src/types` - Tipos Gerais
Definições de tipos TypeScript compartilhados entre features.

### `/src/constants` - Constantes Gerais
Constantes da aplicação usadas globalmente (rotas, endpoints base, etc.).

### `/src/styles` - Estilos Globais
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
// Imports de features
import { HomePage } from '@/features/home'
import { useHome } from '@/features/home/hooks'

// Imports gerais
import { Button } from '@/components/ui'
import { api } from '@/services/api'
import { useLocalStorage } from '@/hooks'
import type { BaseEntity } from '@/types'
import { formatDate } from '@/lib/utils'
```

## 🎨 Estilização

O projeto utiliza Tailwind CSS para estilização. Os estilos globais estão em `src/styles/globals.css`.

## 📚 Próximos Passos

1. Configure suas variáveis de ambiente
2. **Crie uma nova feature em `src/features/[nome-feature]`** seguindo a estrutura:
   - `components/` - Componentes específicos
   - `pages/` - Páginas da feature
   - `hooks/` - Hooks específicos
   - `services/` - Serviços específicos
   - `types/` - Tipos específicos
   - `constants/` - Constantes específicas
   - `index.ts` - Exportações públicas
3. Crie a rota em `src/app/[rota]/page.tsx` que importa a feature
4. Use componentes gerais de `src/components/ui` quando necessário
5. Use utilitários de `src/lib` para funções reutilizáveis

## 🎯 Princípios da Arquitetura

- **Separação clara**: Código específico de features fica em `features/`, código geral fica nas pastas raiz
- **Isolamento**: Cada feature é independente e pode ser desenvolvida separadamente
- **Reutilização**: Componentes, hooks e utilitários gerais são compartilhados
- **Escalabilidade**: Fácil adicionar novas features sem afetar as existentes

## 🤝 Contribuindo

1. Crie uma branch para sua feature
2. Faça commit das suas mudanças
3. Abra um Pull Request

## 📄 Licença

Este projeto é privado.

