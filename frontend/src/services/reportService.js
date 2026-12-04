import { api } from './api'

// Relatórios (somente GESTOR)
// period: "daily" (date = YYYY-MM-DD) ou "monthly" (date = YYYY-MM)
function query(period, date) {
  return new URLSearchParams({ period, date }).toString()
}

export function getSummary(period, date) {
  return api.get(`/reports/summary?${query(period, date)}`)
}

export function getDetailed(period, date) {
  return api.get(`/reports/detailed?${query(period, date)}`)
}

export function getAudit(period, date) {
  return api.get(`/reports/audit?${query(period, date)}`)
}
