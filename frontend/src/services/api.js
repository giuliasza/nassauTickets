// Cliente HTTP central da aplicação.
// Todas as chamadas à API REST passam por aqui: adiciona o token JWT,
// converte a resposta para JSON e padroniza os erros.

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

const TOKEN_KEY = 'nassau.token'
export const AUTH_EXPIRED_EVENT = 'nassau:auth-expired'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  else localStorage.removeItem(TOKEN_KEY)
}

// Erro padronizado. `offline` indica falha de rede (backend fora do ar).
export class ApiError extends Error {
  constructor(message, status = 0, offline = false) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.offline = offline
  }
}

export async function request(path, { method = 'GET', body, auth = true } = {}) {
  const headers = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'

  const token = getToken()
  if (auth && token) headers.Authorization = `Bearer ${token}`

  let response
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError(
      'Serviço temporariamente indisponível. Tentando reconectar...',
      0,
      true,
    )
  }

  // Algumas respostas de erro podem vir sem corpo JSON
  const data = await response.json().catch(() => null)

  if (!response.ok) {
    // Token expirado/inválido: avisa a aplicação para encerrar a sessão
    if (response.status === 401 && headers.Authorization) {
      window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT))
    }

    const message =
      data?.error ||
      (response.status >= 500
        ? 'Erro interno no servidor. Tente novamente em instantes.'
        : 'Não foi possível concluir a operação.')
    throw new ApiError(message, response.status, response.status >= 500)
  }

  return data
}

export const api = {
  get: (path, options) => request(path, { ...options, method: 'GET' }),
  post: (path, body, options) => request(path, { ...options, method: 'POST', body }),
  patch: (path, body, options) => request(path, { ...options, method: 'PATCH', body }),
}
