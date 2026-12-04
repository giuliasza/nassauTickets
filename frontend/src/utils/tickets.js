// Constantes e funções auxiliares relacionadas às senhas.

export const TICKET_TYPES = {
  SP: { code: 'SP', label: 'Prioritária', description: 'Idosos, gestantes, PcD e lactantes' },
  SE: { code: 'SE', label: 'Retirada de Exames', description: 'Retirada de resultados de exames' },
  SG: { code: 'SG', label: 'Geral', description: 'Atendimento geral' },
}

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
