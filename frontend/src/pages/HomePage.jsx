import { Link } from 'react-router-dom'

const MODULES = [
  {
    to: '/totem',
    title: 'Totem',
    text: 'Emissão de senhas pelo cliente, sem necessidade de login.',
  },
  {
    to: '/painel',
    title: 'Painel de chamadas',
    text: 'Exibe as 5 últimas senhas chamadas, com aviso sonoro.',
  },
  {
    to: '/atendimento',
    title: 'Atendimento',
    text: 'Área do atendente no guichê. Requer login.',
  },
  {
    to: '/gestor',
    title: 'Gestão',
    text: 'Cadastros, relatórios diário/mensal e auditoria. Exclusivo do gestor.',
  },
]

function HomePage() {
  return (
    <section>
      <h1>Sistema de Controle de Atendimento</h1>
      <p className="muted">Laboratório de Análises Clínicas — escolha um módulo.</p>

      <div className="card-grid">
        {MODULES.map((module) => (
          <Link key={module.to} to={module.to} className="card card-link">
            <h2>{module.title}</h2>
            <p className="muted">{module.text}</p>
          </Link>
        ))}
      </div>
    </section>
  )
}

export default HomePage
