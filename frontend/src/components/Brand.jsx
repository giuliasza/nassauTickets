import { Link } from 'react-router-dom'

// Logotipo "nT" + nome do sistema. Reutilizado no cabeçalho, totem e login.
function Brand({ subtitle = 'Laboratório de Análises Clínicas', to = '/' }) {
  return (
    <Link to={to} className="brand">
      <span className="brand-mark" aria-hidden="true">nT</span>
      <span>
        <span className="brand-name">nassauTickets</span>
        {subtitle && <span className="brand-sub">{subtitle}</span>}
      </span>
    </Link>
  )
}

export default Brand
