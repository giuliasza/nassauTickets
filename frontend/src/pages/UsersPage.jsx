import { useEffect, useState } from 'react'
import FormField from '../components/FormField'
import StatusToggle from '../components/StatusToggle'
import { useAuth } from '../hooks/useAuth'
import { createUser, listUsers, updateUser } from '../services/userService'

const EMPTY_FORM = { name: '', email: '', password: '', role: 'ATENDENTE' }
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validate(form, isEditing) {
  const errors = {}
  if (!form.name.trim()) errors.name = 'Informe o nome.'
  if (!EMAIL_REGEX.test(form.email.trim())) errors.email = 'E-mail inválido.'
  // Na edição a senha é opcional (só é alterada se preenchida)
  if ((!isEditing || form.password) && form.password.length < 6) {
    errors.password = 'A senha deve ter pelo menos 6 caracteres.'
  }
  return errors
}

function UsersPage() {
  const { user: currentUser } = useAuth()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState(EMPTY_FORM)
  const [editingId, setEditingId] = useState(null)
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState(null)
  const [saving, setSaving] = useState(false)

  const hasManager = users.some((u) => u.role === 'GESTOR')
  const isEditing = Boolean(editingId)

  useEffect(() => {
    listUsers()
      .then(setUsers)
      .catch((err) => setMessage({ type: 'error', text: err.message }))
      .finally(() => setLoading(false))
  }, [])

  function handleChange(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
  }

  function startEdit(user) {
    setEditingId(user._id)
    setForm({ name: user.name, email: user.email, password: '', role: user.role })
    setErrors({})
    setMessage(null)
  }

  function cancelEdit() {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setErrors({})
  }

  // Substitui o usuário alterado na lista
  function replaceUser(updated) {
    setUsers((current) => current.map((u) => (u._id === updated._id ? updated : u)))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const validation = validate(form, isEditing)
    setErrors(validation)
    if (Object.keys(validation).length > 0) return

    setSaving(true)
    setMessage(null)
    try {
      if (isEditing) {
        const data = { name: form.name.trim(), email: form.email.trim() }
        if (form.password) data.password = form.password
        replaceUser(await updateUser(editingId, data))
        setMessage({ type: 'success', text: 'Usuário atualizado.' })
      } else {
        await createUser({ ...form, name: form.name.trim(), email: form.email.trim() })
        setUsers(await listUsers())
        setMessage({ type: 'success', text: 'Usuário cadastrado.' })
      }
      cancelEdit()
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    } finally {
      setSaving(false)
    }
  }

  async function toggleActive(user) {
    setMessage(null)
    try {
      replaceUser(await updateUser(user._id, { active: !user.active }))
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    }
  }

  return (
    <div className="manager-grid">
      <form className="card" onSubmit={handleSubmit} noValidate>
        <h2>{isEditing ? 'Editar usuário' : 'Novo usuário'}</h2>

        <FormField id="name" name="name" label="Nome" value={form.name} onChange={handleChange} error={errors.name} />
        <FormField
          id="email"
          name="email"
          type="email"
          label="E-mail"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
        />
        <FormField
          id="password"
          name="password"
          type="password"
          label={isEditing ? 'Nova senha (opcional)' : 'Senha'}
          autoComplete="new-password"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
        />
        {!isEditing && (
          <FormField id="role" name="role" label="Perfil" as="select" value={form.role} onChange={handleChange}>
            <option value="ATENDENTE">Atendente</option>
            {/* O sistema permite apenas um gestor */}
            <option value="GESTOR" disabled={hasManager}>
              Gestor {hasManager ? '(já cadastrado)' : ''}
            </option>
          </FormField>
        )}

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Salvando...' : isEditing ? 'Salvar alterações' : 'Cadastrar'}
          </button>
          {isEditing && (
            <button type="button" className="btn btn-secondary" onClick={cancelEdit}>
              Cancelar
            </button>
          )}
        </div>
      </form>

      <div className="card">
        <h2>Usuários cadastrados</h2>
        {message && <div className={`alert alert-${message.type}`}>{message.text}</div>}

        {loading ? (
          <p className="muted">Carregando...</p>
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>E-mail</th>
                  <th>Perfil</th>
                  <th>Status</th>
                  <th aria-label="Ações" />
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user._id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>{user.role === 'GESTOR' ? 'Gestor' : 'Atendente'}</td>
                    <td>
                      <StatusToggle
                        active={user.active}
                        // O gestor não pode desativar a própria conta
                        disabled={user._id === currentUser.id}
                        onToggle={() => toggleActive(user)}
                      />
                    </td>
                    <td>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => startEdit(user)}>
                        Editar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default UsersPage
