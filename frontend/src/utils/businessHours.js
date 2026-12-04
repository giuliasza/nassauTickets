// Expediente do laboratório: das 7h às 17h.
// A validação definitiva é feita pelo backend; aqui serve apenas para informar o usuário.
export const OPENING_HOUR = 7
export const CLOSING_HOUR = 17

export function isBusinessHours(date = new Date()) {
  const hour = date.getHours()
  return hour >= OPENING_HOUR && hour < CLOSING_HOUR
}
