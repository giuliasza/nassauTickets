import { createContext } from 'react'

// Contexto de autenticação: { user, loading, login, logout }
export const AuthContext = createContext(null)

export const ROLES = {
  ATENDENTE: 'ATENDENTE',
  GESTOR: 'GESTOR',
}
