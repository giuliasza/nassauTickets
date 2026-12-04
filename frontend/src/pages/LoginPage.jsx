import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import Brand from '../components/Brand'
import FormField from '../components/FormField'
import { useAuth } from '../hooks/useAuth'
import './LoginPage.css'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validate({ email, password }) {
  const errors = {}
  if (!email.trim()) errors.email = 'Informe o e-mail.'
  else if (!EMAIL_REGEX.test(email.trim())) errors.email = 'E-mail inválido.'
  if (!password) errors.password = 'Informe a senha.'
  return errors
}

function LoginPage() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const redirectTo = location.state?.from || '/atendimento'

  if (user) return <Navigate to={redirectTo} replace />

  function handleChange(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const validation = validate(form)
    setErrors(validation)
    if (Object.keys(validation).length > 0) return

    setSubmitting(true)
    setError('')
    try {
      await login(form.email.trim(), form.password)
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="login">
      <form className="login-card card" onSubmit={handleSubmit} noValidate>
        <Brand subtitle="Acesso do atendente" />
        <h1>Entrar</h1>
        <p className="muted">Use as credenciais fornecidas pelo gestor.</p>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        <FormField
          id="email"
          name="email"
          type="email"
          label="E-mail"
          autoComplete="username"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
          autoFocus
        />
        <FormField
          id="password"
          name="password"
          type="password"
          label="Senha"
          autoComplete="current-password"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
        />

        <button type="submit" className="btn btn-primary login-submit" disabled={submitting}>
          {submitting ? 'Entrando...' : 'Entrar'}
        </button>
      </form>
    </div>
  )
}

export default LoginPage
