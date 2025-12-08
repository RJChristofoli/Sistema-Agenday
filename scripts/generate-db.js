// Script para gerar dados para json-server
const fs = require('fs');
const path = require('path');

// Criar usuários primeiro
const users = [
  {
    id: '1',
    email: 'psicologo@email.com',
    password: 'senha123',
    name: 'Dr. Psicólogo',
    role: 'psicologo',
    phone: '(11) 99999-0001',
    crp: '06/123456',
    uf: 'SP',
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: '2',
    email: 'paciente@email.com',
    password: 'senha123',
    name: 'Paciente Teste',
    role: 'paciente',
    phone: '(11) 99999-0002',
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
];

const psicologoUserId = '1';
const pacienteUserId = '2';
const pacienteName = 'Paciente Teste';

// Arrays de dados para gerar variações
const firstNames = [
  'Maria', 'João', 'Ana', 'Pedro', 'Carla', 'Roberto', 'Fernanda', 'Lucas', 'Juliana', 'Ricardo',
  'Patricia', 'Marcos', 'Beatriz', 'Felipe', 'Camila', 'Rafael', 'Mariana', 'Thiago', 'Larissa', 'Gustavo',
  'Amanda', 'Bruno', 'Isabela', 'Diego', 'Vanessa', 'André', 'Gabriela', 'Rodrigo', 'Priscila', 'Leandro',
  'Renata', 'Eduardo', 'Tatiana', 'Vinicius', 'Daniela', 'Paulo', 'Carolina', 'Henrique', 'Leticia', 'Fábio',
  'Monique', 'Alexandre', 'Bianca', 'Guilherme', 'Adriana', 'Marcelo', 'Cristina', 'Igor', 'Simone', 'Leonardo'
];

const lastNames = [
  'Silva', 'Santos', 'Oliveira', 'Souza', 'Rodrigues', 'Ferreira', 'Alves', 'Pereira', 'Lima', 'Gomes',
  'Ribeiro', 'Carvalho', 'Almeida', 'Lopes', 'Martins', 'Rocha', 'Costa', 'Mendes', 'Nunes', 'Moreira',
  'Fernandes', 'Araújo', 'Barbosa', 'Dias', 'Monteiro', 'Cardoso', 'Teixeira', 'Cavalcanti', 'Freitas', 'Melo',
  'Ramos', 'Azevedo', 'Machado', 'Correia', 'Reis', 'Nascimento', 'Cunha', 'Pinto', 'Vieira', 'Machado',
  'Barros', 'Moraes', 'Campos', 'Duarte', 'Viana', 'Xavier', 'Brito', 'Castro', 'Pires', 'Moura'
];

const specialties = [
  'Terapia Cognitivo-Comportamental', 'Ansiedade', 'Depressão', 'Transtornos Alimentares',
  'Transtorno de Estresse Pós-Traumático', 'Terapia de Casal', 'Terapia Familiar',
  'Psicologia Clínica', 'Neuropsicologia', 'Psicologia Hospitalar'
];

const categories = ['evolucao', 'anamnese', 'avaliacao', 'observacao', 'outro'];
const statuses = ['scheduled', 'confirmed', 'completed', 'cancelled', 'no-show'];
const paymentStatuses = ['pending', 'paid', 'partial']; // Para appointments
const paymentStatusesForPayments = ['pending', 'completed', 'cancelled']; // Para payments
const paymentMethods = ['pix', 'card', 'cash', 'transfer'];
const channels = ['whatsapp', 'sms', 'email'];
const templateTypes = ['reminder', 'confirmation', 'cancellation', 'custom'];

// Função para gerar CPF aleatório
function generateCPF() {
  const n1 = Math.floor(Math.random() * 10);
  const n2 = Math.floor(Math.random() * 10);
  const n3 = Math.floor(Math.random() * 10);
  const n4 = Math.floor(Math.random() * 10);
  const n5 = Math.floor(Math.random() * 10);
  const n6 = Math.floor(Math.random() * 10);
  const n7 = Math.floor(Math.random() * 10);
  const n8 = Math.floor(Math.random() * 10);
  const n9 = Math.floor(Math.random() * 10);
  return `${n1}${n2}${n3}.${n4}${n5}${n6}.${n7}${n8}${n9}-00`;
}

// Função para gerar telefone aleatório
function generatePhone() {
  const ddd = ['11', '21', '31', '41', '47', '48', '51', '61', '71', '81', '85'];
  const num = Math.floor(100000000 + Math.random() * 900000000);
  return `(${ddd[Math.floor(Math.random() * ddd.length)]}) ${String(num).substring(0, 5)}-${String(num).substring(5)}`;
}

// Função para gerar email
function generateEmail(firstName, lastName) {
  const domains = ['gmail.com', 'hotmail.com', 'yahoo.com.br', 'outlook.com', 'email.com'];
  return `${firstName.toLowerCase()}.${lastName.toLowerCase()}@${domains[Math.floor(Math.random() * domains.length)]}`;
}

// Função para gerar data aleatória entre duas datas
function randomDate(start = new Date(2023, 0, 1), end = new Date()) {
  const date = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
  return date.toISOString().split('T')[0];
}

// Função para gerar data aleatória em um mês específico de 2025
function randomDateInMonth(year, month) {
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const day = Math.floor(Math.random() * daysInMonth) + 1;
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

// Função para gerar data de nascimento (18-80 anos)
function randomBirthDate() {
  const age = 18 + Math.floor(Math.random() * 62);
  const year = new Date().getFullYear() - age;
  const month = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
  const day = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Gerar pacientes (80 pacientes para ter mais dados)
const patients = [];
for (let i = 1; i <= 80; i++) {
  const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
  const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
  const name = `${firstName} ${lastName}`;
  const birthDate = randomBirthDate();
  // Pacientes criados ao longo de 2024 e início de 2025
  const createdAt = randomDate(new Date(2024, 0, 1), new Date(2025, 2, 31));
  
  patients.push({
    id: String(i),
    name,
    email: generateEmail(firstName, lastName),
    phone: generatePhone(),
    birthDate,
    cpf: generateCPF(),
    address: `Rua ${firstName}, ${Math.floor(Math.random() * 9999) + 1} - São Paulo, SP`,
    emergencyContact: Math.random() > 0.3 ? generatePhone() : undefined,
    createdAt,
    lastAppointment: Math.random() > 0.4 ? randomDate(new Date(2025, 0, 1), new Date(2025, 11, 31)) : undefined,
    status: Math.random() > 0.2 ? 'active' : 'inactive',
    consentAccepted: Math.random() > 0.3,
    consentVersion: Math.random() > 0.5 ? '1.2' : '1.1',
    consentDate: Math.random() > 0.5 ? createdAt : undefined,
    userId: psicologoUserId, // Todos os pacientes pertencem ao psicólogo
  });
}

// Função para gerar status de consulta baseado na data
// - Hoje: sempre "scheduled"
// - Futuro: sempre "scheduled"
// - Passado: apenas "completed" ou "cancelled"
function generateAppointmentStatus(dateString) {
  const appointmentDate = new Date(dateString);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  appointmentDate.setHours(0, 0, 0, 0);
  
  // Se a consulta é hoje ou no futuro, sempre "scheduled"
  if (appointmentDate >= today) {
    return 'scheduled';
  }
  
  // Se a consulta é no passado, apenas "completed" ou "cancelled"
  // 95% completed, 5% cancelled
  const rand = Math.random();
  return rand < 0.95 ? 'completed' : 'cancelled';
}

// Gerar consultas distribuídas ao longo de todo o ano de 2025
// ~600 consultas (50 por mês em média)
const appointments = [];
let appointmentId = 1;

// Gerar consultas para cada mês de 2025
for (let month = 0; month < 12; month++) {
  // Entre 40-60 consultas por mês
  const appointmentsPerMonth = 45 + Math.floor(Math.random() * 20);
  
  for (let i = 0; i < appointmentsPerMonth; i++) {
    const patient = patients[Math.floor(Math.random() * patients.length)];
    const date = randomDateInMonth(2025, month);
    const hours = ['08:00', '09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '17:00'];
    const time = hours[Math.floor(Math.random() * hours.length)];
    const isTeleconsulta = Math.random() > 0.5;
    const appointmentStatus = generateAppointmentStatus(date);
    
    // 10% das consultas são do paciente, 90% são do psicólogo
    const isPacienteAppointment = Math.random() < 0.1;
    const appointmentUserId = isPacienteAppointment ? pacienteUserId : psicologoUserId;
    const appointmentPatientName = isPacienteAppointment ? pacienteName : patient.name;
    const appointmentPatientId = isPacienteAppointment ? pacienteUserId : patient.id;
    
    appointments.push({
      id: String(appointmentId++),
      patientId: appointmentPatientId,
      patientName: appointmentPatientName,
      date,
      time,
      duration: [50, 60, 90][Math.floor(Math.random() * 3)],
      status: appointmentStatus, // Status baseado na data
      type: isTeleconsulta ? 'teleconsulta' : 'presencial',
      meetingLink: isTeleconsulta && Math.random() > 0.3 
        ? `https://meet.google.com/${Math.random().toString(36).substring(7)}` 
        : undefined,
      paymentStatus: paymentStatuses[Math.floor(Math.random() * paymentStatuses.length)],
      value: [150, 200, 250, 300][Math.floor(Math.random() * 4)],
      notes: Math.random() > 0.7 ? 'Observações adicionais sobre a consulta.' : undefined,
      userId: appointmentUserId, // Associar ao usuário correto
    });
  }
}

// Gerar registros médicos distribuídos ao longo de 2025
// ~800 registros (relacionados às consultas)
const medicalRecords = [];
const recordContents = [
  'Paciente relatou melhora significativa nos sintomas após início da medicação.',
  'Sessão focada em técnicas de reestruturação cognitiva.',
  'Primeira sessão de acompanhamento. Paciente retornou com níveis de estresse elevados.',
  'Anamnese inicial realizada. Paciente apresenta histórico relevante.',
  'Avaliação psicológica completa realizada. Aplicados testes padronizados.',
  'Sessão produtiva. Paciente demonstrou boa adesão ao tratamento.',
  'Observação: Paciente chegou atrasado. Relatou dificuldades com transporte.',
  'Trabalhamos técnicas de mindfulness e regulação emocional.',
  'Paciente identificou pensamentos automáticos negativos relacionados ao trabalho.',
  'Revisamos estratégias de gerenciamento de tempo e organização.',
  'Sessão focada em exposição gradual e enfrentamento de medos.',
  'Paciente apresentou progresso significativo nas últimas semanas.',
  'Discutimos questões relacionadas à autoestima e autoconfiança.',
  'Aplicação de técnicas de respiração e relaxamento.',
  'Avaliação de progresso: paciente demonstra melhora consistente.',
];

let recordId = 1;
// Gerar registros para cada mês de 2025
for (let month = 0; month < 12; month++) {
  // ~60-70 registros por mês
  const recordsPerMonth = 60 + Math.floor(Math.random() * 10);
  
  for (let i = 0; i < recordsPerMonth; i++) {
    const patient = patients[Math.floor(Math.random() * patients.length)];
    const date = randomDateInMonth(2025, month);
    const category = categories[Math.floor(Math.random() * categories.length)];
    const content = recordContents[Math.floor(Math.random() * recordContents.length)];
    
    medicalRecords.push({
      id: String(recordId++),
      patientId: patient.id,
      date,
      category,
      content: `${content} Próxima sessão: continuar trabalho com técnicas específicas.`,
      createdBy: 'Dra. Ana Carolina Silva',
      version: 1,
      userId: psicologoUserId, // Todos os prontuários pertencem ao psicólogo
      attachments: Math.random() > 0.8 ? [{
        id: String(recordId),
        name: `documento_${recordId}.pdf`,
        type: 'pdf',
        url: '#',
        uploadedAt: `${date}T${Math.floor(Math.random() * 12) + 8}:00:00`,
      }] : undefined,
    });
  }
}

// Gerar pagamentos distribuídos ao longo de 2025
// ~500 pagamentos (relacionados às consultas)
const payments = [];
let paymentId = 1;

// Função para gerar status de pagamento com distribuição realista
// 88% completed, 10% pending, 2% cancelled
function generatePaymentStatus() {
  const rand = Math.random();
  if (rand < 0.90) return 'completed'; // 90% concluídos/pagos (maioria)
  if (rand < 0.98) return 'pending';   // 8% pendentes (poucos)
  return 'cancelled';                   // 2% cancelados (raros)
}

// Gerar pagamentos para cada mês de 2025
for (let month = 0; month < 12; month++) {
  // ~35-45 pagamentos por mês
  const paymentsPerMonth = 35 + Math.floor(Math.random() * 10);
  
  for (let i = 0; i < paymentsPerMonth; i++) {
    const appointment = appointments[Math.floor(Math.random() * appointments.length)];
    const patient = patients.find(p => p.id === appointment.patientId) || { id: appointment.patientId, name: appointment.patientName };
    const date = randomDateInMonth(2025, month);
    const paymentStatus = generatePaymentStatus();
    
    // 10% dos pagamentos são do paciente, 90% são do psicólogo
    const isPacientePayment = Math.random() < 0.1;
    const paymentUserId = isPacientePayment ? pacienteUserId : psicologoUserId;
    const paymentPatientName = isPacientePayment ? pacienteName : patient.name;
    const paymentPatientId = isPacientePayment ? pacienteUserId : patient.id;
    
    payments.push({
      id: String(paymentId++),
      patientId: paymentPatientId,
      patientName: paymentPatientName,
      appointmentId: Math.random() > 0.3 ? appointment.id : undefined,
      amount: appointment.value,
      method: paymentMethods[Math.floor(Math.random() * paymentMethods.length)],
      status: paymentStatus, // Usar status correto: 'pending' | 'completed' | 'cancelled'
      date,
      receiptGenerated: paymentStatus === 'completed' ? Math.random() > 0.2 : false, // Completados têm mais chance de ter recibo
      userId: paymentUserId, // Associar ao usuário correto
    });
  }
}

// Gerar templates de mensagem (15 templates)
const messageTemplates = [
  {
    id: '1',
    name: 'Lembrete 24h',
    content: 'Olá {nome}! Lembrando que sua consulta está agendada para amanhã, {data} às {hora}. Caso precise remarcar, entre em contato.',
    channel: 'whatsapp',
    type: 'reminder',
  },
  {
    id: '2',
    name: 'Confirmação de Agendamento',
    content: 'Sua consulta foi agendada com sucesso para {data} às {hora}. Aguardamos você!',
    channel: 'email',
    type: 'confirmation',
  },
  {
    id: '3',
    name: 'Cancelamento',
    content: 'Sua consulta do dia {data} foi cancelada. Entre em contato para reagendar.',
    channel: 'sms',
    type: 'cancellation',
  },
  {
    id: '4',
    name: 'Lembrete 1h antes',
    content: 'Olá {nome}! Sua consulta está agendada para hoje às {hora}. Nos vemos em breve!',
    channel: 'whatsapp',
    type: 'reminder',
  },
  {
    id: '5',
    name: 'Bem-vindo',
    content: 'Olá {nome}! Bem-vindo ao nosso sistema. Estamos felizes em tê-lo conosco.',
    channel: 'email',
    type: 'custom',
  },
];

for (let i = 6; i <= 15; i++) {
  messageTemplates.push({
    id: String(i),
    name: `Template ${i}`,
    content: `Mensagem personalizada {nome} para {data} às {hora}.`,
    channel: channels[Math.floor(Math.random() * channels.length)],
    type: templateTypes[Math.floor(Math.random() * templateTypes.length)],
  });
}

// Gerar notificações distribuídas ao longo de 2025
// ~400 notificações
const notifications = [];
const notificationTitles = [
  'Nova Consulta Agendada',
  'Consulta Cancelada',
  'Pagamento Recebido',
  'Lembrete de Consulta',
  'Nova Mensagem',
  'Atualização de Prontuário',
  'Confirmação de Agendamento',
];

let notificationId = 1;
// Gerar notificações para cada mês de 2025
for (let month = 0; month < 12; month++) {
  // ~30-35 notificações por mês
  const notificationsPerMonth = 30 + Math.floor(Math.random() * 5);
  
  for (let i = 0; i < notificationsPerMonth; i++) {
    const patient = patients[Math.floor(Math.random() * patients.length)];
    const title = notificationTitles[Math.floor(Math.random() * notificationTitles.length)];
    const date = randomDateInMonth(2025, month);
    const hour = Math.floor(Math.random() * 12) + 8;
    const minute = Math.floor(Math.random() * 60);
    
    notifications.push({
      id: String(notificationId++),
      type: ['appointment', 'cancellation', 'payment', 'system'][Math.floor(Math.random() * 4)],
      title,
      message: `${patient.name}: ${title.toLowerCase()}`,
      read: Math.random() > 0.5,
      createdAt: `${date}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00`,
    });
  }
}

// Configurações de Teleconsulta
const teleconsultationConfig = [{
  id: '1',
  defaultPlatform: 'google-meet',
  autoGenerateLink: true,
  sendLinkByEmail: true,
  reminder15MinBefore: true,
  reminder1HourBefore: false,
  reminder24HoursBefore: true,
}];

// Configurações de Agenda
const scheduleConfig = [
  { dayOfWeek: 0, startTime: '08:00', endTime: '18:00', enabled: false },
  { dayOfWeek: 1, startTime: '08:00', endTime: '18:00', enabled: true },
  { dayOfWeek: 2, startTime: '08:00', endTime: '18:00', enabled: true },
  { dayOfWeek: 3, startTime: '08:00', endTime: '18:00', enabled: true },
  { dayOfWeek: 4, startTime: '08:00', endTime: '18:00', enabled: true },
  { dayOfWeek: 5, startTime: '08:00', endTime: '14:00', enabled: true },
  { dayOfWeek: 6, startTime: '08:00', endTime: '18:00', enabled: false },
];

// Configurações Gerais
const settings = [{
  id: '1',
  // Políticas de Agendamento
  cancellationMinHours: 24,
  cancellationLateFee: 50, // percentual
  noShowFee: 100, // percentual
  noShowWarningAfter: 2, // número de faltas
  policyMessage: 'Cancelamentos devem ser feitos com no mínimo 24h de antecedência. Faltas sem aviso prévio estão sujeitas a cobrança integral.',
  // Notificações
  notifyNewAppointments: true,
  notifyCancellations: true,
  notifyPayments: true,
  notifyDailySummary: false,
  notifyByEmail: true,
}];

// Criar objeto final
const db = {
  users, // Adicionar usuários
  patients,
  appointments,
  medicalRecords,
  payments,
  messageTemplates,
  notifications,
  professional: [{
    id: '1',
    name: 'Dra. Ana Carolina Silva',
    email: 'ana.silva@agenday.com',
    phone: '(11) 99999-1234',
    crp: '06/123456',
    uf: 'SP',
    specialties: ['Terapia Cognitivo-Comportamental', 'Ansiedade', 'Depressão'],
    sessionValue: 200,
    sessionDuration: 50,
  }],
  teleconsultationConfig,
  scheduleConfig,
  settings,
  passwordResetTokens: [], // Adicionar array vazio para tokens de reset
};

// Salvar arquivo
const outputPath = path.join(__dirname, '..', 'db.json');

// Verificar se o arquivo existe e apagar antes de criar um novo
if (fs.existsSync(outputPath)) {
  fs.unlinkSync(outputPath);
  console.log('🗑️  Arquivo db.json existente removido');
}

// Criar novo arquivo
fs.writeFileSync(outputPath, JSON.stringify(db, null, 2), 'utf8');

console.log('✅ Arquivo db.json criado com sucesso!');
console.log(`📊 Estatísticas:`);
console.log(`   - ${users.length} usuários (psicologo@email.com e paciente@email.com)`);
console.log(`   - ${patients.length} pacientes (associados ao psicólogo)`);
console.log(`   - ${appointments.length} consultas (distribuídas ao longo de 2025)`);
console.log(`   - ${medicalRecords.length} registros médicos (distribuídos ao longo de 2025)`);
console.log(`   - ${payments.length} pagamentos (distribuídos ao longo de 2025)`);
console.log(`   - ${messageTemplates.length} templates de mensagem`);
console.log(`   - ${notifications.length} notificações (distribuídas ao longo de 2025)`);
console.log(`   - 1 configuração de teleconsulta`);
console.log(`   - 7 configurações de agenda`);
console.log(`   - 1 configuração geral`);
console.log(`\n🔐 Credenciais:`);
console.log(`   Psicólogo: psicologo@email.com / senha123`);
console.log(`   Paciente: paciente@email.com / senha123`);
