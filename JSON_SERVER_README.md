# JSON Server - Dataset para Desenvolvimento

Este projeto utiliza o **json-server** para criar uma API REST fake com dados de exemplo para desenvolvimento e testes.

## Como usar

### 1. Instalar dependências (já instalado)
```bash
npm install
```

### 2. Iniciar o json-server
Em um terminal separado, execute:
```bash
npm run json-server
```

O servidor será iniciado em `http://localhost:3001`

### 3. Iniciar o projeto Next.js
Em outro terminal:
```bash
npm run dev
```

## Endpoints disponíveis

O json-server cria automaticamente endpoints REST para cada recurso no `db.json`:

- **GET** `http://localhost:3001/patients` - Lista todos os pacientes
- **GET** `http://localhost:3001/medicalRecords` - Lista todos os registros médicos
- **GET** `http://localhost:3001/appointments` - Lista todos os agendamentos
- **GET** `http://localhost:3001/payments` - Lista todos os pagamentos
- **GET** `http://localhost:3001/messageTemplates` - Lista todos os templates de mensagem
- **GET** `http://localhost:3001/notifications` - Lista todas as notificações

### Exemplos de uso:

```bash
# Buscar todos os registros médicos
curl http://localhost:3001/medicalRecords

# Buscar registro específico
curl http://localhost:3001/medicalRecords/1

# Filtrar por paciente
curl http://localhost:3001/medicalRecords?patientId=1

# Filtrar por categoria
curl http://localhost:3001/medicalRecords?category=evolucao

# Criar novo registro
curl -X POST http://localhost:3001/medicalRecords \
  -H "Content-Type: application/json" \
  -d '{
    "patientId": "1",
    "date": "2024-12-10",
    "content": "Nova evolução...",
    "category": "evolucao",
    "createdBy": "Dra. Ana Carolina Silva",
    "version": 1
  }'
```

## Estrutura de dados

O arquivo `db.json` contém:

- **12 pacientes** com dados completos
- **30 registros médicos** com diferentes categorias
- **12 agendamentos** variados
- **5 pagamentos** de exemplo
- **3 templates de mensagem**
- **3 notificações**

## Integração no código

O projeto segue uma arquitetura limpa (Clean Architecture) com services organizados por feature. Cada feature possui seu próprio service dentro de `src/features/[feature]/services/`:

### Estrutura de Services

- **Pacientes**: `src/features/patients/services/patientsService.ts`
- **Agendamentos**: `src/features/agenda/services/agendaService.ts`
- **Prontuários**: `src/features/medical-records/services/medicalRecordsService.ts`
- **Financeiro**: `src/features/financial/services/financialService.ts`
- **Comunicações**: `src/features/communications/services/communicationsService.ts`
- **Notificações**: `src/features/notifications/services/notificationsService.ts`

### Exemplo de uso:

```typescript
import { medicalRecordsService } from '@/features/medical-records/services'

// Buscar todos os registros
const records = await medicalRecordsService.list()

// Buscar por paciente
const patientRecords = await medicalRecordsService.getByPatient('1')

// Criar novo registro
const newRecord = await medicalRecordsService.create({
  patientId: '1',
  date: '2024-12-10',
  content: 'Nova evolução...',
  category: 'evolucao',
  createdBy: 'Dra. Ana Carolina Silva'
})

// Atualizar registro
const updated = await medicalRecordsService.update('1', {
  content: 'Conteúdo atualizado...'
})

// Deletar registro
await medicalRecordsService.delete('1')
```

### Cliente HTTP Base

Todos os services utilizam o cliente HTTP base em `src/services/jsonServerClient.ts`, que centraliza a comunicação com o json-server.

## Variáveis de ambiente

Para configurar a URL do json-server, crie um arquivo `.env.local`:

```env
NEXT_PUBLIC_JSON_SERVER_URL=http://localhost:3001
```

## Notas

- O json-server salva alterações automaticamente no `db.json`
- Em produção, substitua o `jsonServerClient` por uma API real
- Os services têm tratamento de erro e retornam arrays vazios em caso de falha
- A arquitetura permite fácil migração para uma API real, bastando substituir o cliente HTTP base
