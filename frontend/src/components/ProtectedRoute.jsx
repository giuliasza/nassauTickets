import { Link, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

// Protege rotas que exigem login e, opcionalmente, um perfil específico.
function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <p className="centered muted">Verificando sessão...</p>
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  if (roles && !roles.includes(user.role)) {
    return (
      <section className="centered">
        <h1>Acesso restrito</h1>
        <p className="muted">Seu perfil não tem permissão para acessar esta página.</p>
        <Link to="/" className="btn btn-primary">Voltar ao início</Link>
      </section>
    )
  }

  return children
}

export default ProtectedRoute
