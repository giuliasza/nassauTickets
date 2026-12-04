import { NavLink, Outlet } from 'react-router-dom'

// Estrutura comum das telas internas: cabeçalho com navegação + conteúdo.
function Layout() {
  return (
    <div className="layout">
      <header className="topbar">
        <NavLink to="/" className="brand">
          <span className="brand-mark" aria-hidden="true">NT</span>
          nassauTickets
        </NavLink>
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
