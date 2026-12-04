import { NavLink, Outlet } from 'react-router-dom'
import Brand from './Brand'

// Estrutura comum das telas internas: cabeçalho com navegação + conteúdo.
function Layout() {
  return (
    <div className="layout">
      <header className="topbar">
        <Brand />
        <nav className="topnav" aria-label="Navegação principal">
          <NavLink to="/totem">Totem</NavLink>
          <NavLink to="/painel">Painel</NavLink>
        </nav>
      </header>
      <main className="content">
        <Outlet />
      </main>
    </div>
  )
}

export default Layout
