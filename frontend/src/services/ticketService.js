import { api } from './api'

// Totem: emite uma senha anônima. `type` = "SP" | "SE" | "SG"
export function issueTicket(type) {
  return api.post('/tickets', { type }, { auth: false })
}
