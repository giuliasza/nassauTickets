import { api } from './api'

// Lista os guichês cadastrados (ordenados pelo número)
export function listCounters() {
  return api.get('/counters')
}
