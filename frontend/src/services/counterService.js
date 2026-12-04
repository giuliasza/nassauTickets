import { api } from './api'

// Lista os guichês cadastrados (ordenados pelo número)
export function listCounters() {
  return api.get('/counters')
}

// ===== Gestor =====
export function createCounter(number) {
  return api.post('/counters', { number })
}

// data: { number?, active? }
export function updateCounter(id, data) {
  return api.patch(`/counters/${id}`, data)
}
