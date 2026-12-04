import { api } from './api'

// Normaliza o usuário (o login retorna `id`, o /auth/me retorna `_id`)
function toUser(data) {
  return {
    id: data.id ?? data._id,
    name: data.name,
    email: data.email,
    role: data.role,
  }
}

export async function login(email, password) {
  const data = await api.post('/auth/login', { email, password }, { auth: false })
  return { token: data.token, user: toUser(data.user) }
}

export async function getCurrentUser() {
  const data = await api.get('/auth/me')
  return toUser(data)
}
