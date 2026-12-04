import { api } from './api'

// Painel público: 5 últimas senhas chamadas
export function getLatestCalls() {
  return api.get('/panel/latest', { auth: false })
}
