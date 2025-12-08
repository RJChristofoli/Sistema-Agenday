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

O serviço `src/services/jsonServerApi.ts` contém funções para consumir a API:

```typescript
import { fetchMedicalRecords, createMedicalRecord } from '@/services/jsonServerApi'

// Buscar registros
const records = await fetchMedicalRecords()

// Criar novo registro
const newRecord = await createMedicalRecord({
  patientId: '1',
  date: '2024-12-10',
  content: 'Nova evolução...',
  category: 'evolucao',
  createdBy: 'Dra. Ana Carolina Silva'
})
```

## Variáveis de ambiente

Para configurar a URL do json-server, crie um arquivo `.env.local`:

```env
NEXT_PUBLIC_JSON_SERVER_URL=http://localhost:3001
```

## Notas

- O json-server salva alterações automaticamente no `db.json`
- Em produção, substitua por uma API real
- O serviço `jsonServerApi.ts` tem fallback para dados mock em caso de erro
