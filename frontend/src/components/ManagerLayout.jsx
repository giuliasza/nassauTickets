import { NavLink, Outlet } from 'react-router-dom'

// Área do gestor: submenu + conteúdo da seção escolhida
function ManagerLayout() {
  return (
    <section>
      <h1>Gestão</h1>
      <p className="muted">Cadastros e relatórios do sistema, disponíveis apenas para o gestor.</p>

      <nav className="tabs" aria-label="Seções da gestão">
        <NavLink to="/gestor/usuarios">Usuários</NavLink>
        <NavLink to="/gestor/guiches">Guichês</NavLink>
        <NavLink to="/gestor/relatorios">Relatórios</NavLink>
      </nav>

      <Outlet />
    </section>
  )
}

export default ManagerLayout
