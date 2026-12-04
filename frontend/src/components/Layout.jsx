import { NavLink, Outlet } from 'react-router-dom'
import { ROLES } from '../context/authContext'
import { useAuth } from '../hooks/useAuth'
import Brand from './Brand'

// Estrutura comum das telas internas: cabeçalho com navegação + conteúdo.
function Layout() {
  const { user, logout } = useAuth()

  return (
    <div className="layout">
      <header className="topbar">
        <Brand />
        <nav className="topnav" aria-label="Navegação principal">
          <NavLink to="/totem">Totem</NavLink>
          <NavLink to="/painel">Painel</NavLink>
          {user && <NavLink to="/atendimento">Atendimento</NavLink>}
          {user?.role === ROLES.GESTOR && <NavLink to="/gestor">Gestão</NavLink>}
        </nav>
        <div className="topbar-user">
          {user ? (
            <>
              <span className="topbar-user-info">
                <strong>{user.name}</strong>
                <small>{user.role === ROLES.GESTOR ? 'Gestor' : 'Atendente'}</small>
              </span>
              <button type="button" className="btn btn-secondary" onClick={logout}>
                Sair
              </button>
            </>
          ) : (
            <NavLink to="/login" className="btn btn-primary">
              Entrar
            </NavLink>
          )}
        </div>
      </header>
      <main className="content">
        <Outlet />
      </main>
    </div>
  )
}

export default Layout
