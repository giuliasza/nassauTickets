import { api } from './api'

// Totem: emite uma senha anônima. `type` = "SP" | "SE" | "SG"
export function issueTicket(type) {
  return api.post('/tickets', { type }, { auth: false })
}

// ===== Atendimento (Agente Atendente) =====

// Senha em aberto do atendente logado (ou null)
export async function getActiveTicket() {
  const data = await api.get('/tickets/active')
  return data.ticket
}

// Chama a próxima senha da fila, respeitando a regra de prioridade do backend
export function callNext(counterId) {
  return api.post('/tickets/call-next', { counterId })
}

export async function recallTicket(id) {
  return (await api.post(`/tickets/${id}/recall`)).ticket
}

export async function startService(id) {
  return (await api.post(`/tickets/${id}/start`)).ticket
}

export async function finishService(id) {
  return (await api.post(`/tickets/${id}/finish`)).ticket
}

export async function markNoShow(id) {
  return (await api.post(`/tickets/${id}/no-show`)).ticket
}
