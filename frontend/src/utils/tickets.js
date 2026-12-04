// Constantes e funções auxiliares relacionadas às senhas.

export const TICKET_TYPES = {
  SP: {
    code: 'SP',
    label: 'Prioritária',
    title: 'Senha Prioritária',
    description: 'Idosos (60+), gestantes, lactantes, PCD ou crianças de colo',
  },
  SE: {
    code: 'SE',
    label: 'Retirada de Exames',
    title: 'Retirada de Exames',
    description: 'Atendimento rápido exclusivo para entrega de laudos e resultados',
  },
  SG: {
    code: 'SG',
    label: 'Geral',
    title: 'Senha Geral',
    description: 'Coleta de exames, orçamentos, agendamentos e atendimento convencional',
  },
}

// Meta de tempo médio de atendimento por tipo (minutos)
export const SERVICE_TARGET_MINUTES = { SP: 15, SE: 2, SG: 5 }

export const TICKET_STATUS = {
  EMITIDA: 'Emitida',
  AGUARDANDO: 'Aguardando',
  CHAMADA: 'Chamada',
  CHAMADA_NOVAMENTE: 'Chamada novamente',
  EM_ATENDIMENTO: 'Em atendimento',
  ATENDIDA: 'Atendida',
  NAO_COMPARECEU: 'Não compareceu',
  DESCARTADA: 'Descartada',
}

export function typeLabel(type) {
  return TICKET_TYPES[type]?.label ?? type
}

export function statusLabel(status) {
  return TICKET_STATUS[status] ?? status
}

// 2 -> "02"
export function formatCounter(number) {
  if (number === null || number === undefined) return ''
  return String(number).padStart(2, '0')
}

// "2026-12-02T10:15:00.000Z" -> "02/12/2026 07:15"
export function formatDateTime(value) {
  if (!value) return ''
  return new Date(value).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatTime(value) {
  if (!value) return ''
  return new Date(value).toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

// 125 -> "02:05"
export function formatDuration(totalSeconds) {
  const seconds = Math.max(0, Math.floor(totalSeconds))
  const minutes = String(Math.floor(seconds / 60)).padStart(2, '0')
  return `${minutes}:${String(seconds % 60).padStart(2, '0')}`
}

// Data local no formato aceito pelos relatórios: "2026-12-03" (diário) ou "2026-12" (mensal)
export function todayISO(period = 'daily') {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return period === 'monthly' ? `${now.getFullYear()}-${month}` : `${now.getFullYear()}-${month}-${day}`
}

// Minutos decimais -> texto legível: 6.4 -> "6 min 24 s", 0.02 -> "1 s", 15 -> "15 min"
export function formatMinutes(value) {
  const totalSeconds = Math.round(Number(value ?? 0) * 60)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  if (minutes === 0) return `${seconds} s`
  if (seconds === 0) return `${minutes} min`
  return `${minutes} min ${seconds} s`
}
