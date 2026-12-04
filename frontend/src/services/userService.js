import { api } from './api'

// Cadastro de usuários (somente GESTOR)
export function listUsers() {
  return api.get('/users')
}

// data: { name, email, password, role }
export function createUser(data) {
  return api.post('/users', data)
}

// data: { name?, email?, password?, active? }
export function updateUser(id, data) {
  return api.patch(`/users/${id}`, data)
}
