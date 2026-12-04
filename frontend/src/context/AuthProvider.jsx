import { useCallback, useEffect, useMemo, useState } from 'react'
import { AUTH_EXPIRED_EVENT, getToken, setToken } from '../services/api'
import * as authService from '../services/authService'
import { AuthContext } from './authContext'

const USER_KEY = 'nassau.user'

function readStoredUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY))
  } catch {
    return null
  }
}

// Mantém o usuário logado disponível para toda a aplicação
function AuthProvider({ children }) {
  const [user, setUser] = useState(() => (getToken() ? readStoredUser() : null))
  const [loading, setLoading] = useState(() => Boolean(getToken()))

  const logout = useCallback(() => {
    setToken(null)
    localStorage.removeItem(USER_KEY)
    setUser(null)
  }, [])

  const login = useCallback(async (email, password) => {
    const { token, user: loggedUser } = await authService.login(email, password)
    setToken(token)
    localStorage.setItem(USER_KEY, JSON.stringify(loggedUser))
    setUser(loggedUser)
    return loggedUser
  }, [])

  // Ao recarregar a página, confirma no backend se o token ainda é válido
  useEffect(() => {
    if (!getToken()) return
    authService
      .getCurrentUser()
      .then((current) => {
        localStorage.setItem(USER_KEY, JSON.stringify(current))
        setUser(current)
      })
      .catch((err) => {
        // Se o backend estiver fora do ar, mantém a sessão salva localmente
        if (!err.offline) logout()
      })
      .finally(() => setLoading(false))
  }, [logout])

  // Qualquer resposta 401 da API encerra a sessão
  useEffect(() => {
    window.addEventListener(AUTH_EXPIRED_EVENT, logout)
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, logout)
  }, [logout])

  const value = useMemo(() => ({ user, loading, login, logout }), [user, loading, login, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthProvider
