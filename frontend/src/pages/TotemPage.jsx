import { useEffect, useState } from 'react'
import Brand from '../components/Brand'
import TicketOptionCard from '../components/TicketOptionCard'
import { useClock } from '../hooks/useClock'
import { issueTicket } from '../services/ticketService'
import { isBusinessHours } from '../utils/businessHours'
import { TICKET_TYPES, typeLabel } from '../utils/tickets'
import './TotemPage.css'

// Tempo que o destaque da senha recém-emitida fica visível
const HIGHLIGHT_MS = 8000

function TotemPage() {
  const now = useClock()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [lastTicket, setLastTicket] = useState(null)
  const [highlight, setHighlight] = useState(false)

  const open = isBusinessHours(now)

  // Remove o destaque da senha emitida depois de alguns segundos
  useEffect(() => {
    if (!highlight) return
    const id = setTimeout(() => setHighlight(false), HIGHLIGHT_MS)
    return () => clearTimeout(id)
  }, [highlight])

  async function handleSelect(type) {
    setLoading(true)
    setError('')
    try {
      const ticket = await issueTicket(type)
      setLastTicket(ticket)
      setHighlight(true)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="totem">
      <header className="totem-header">
        <Brand />
        <div className="totem-status">
          <span className={`pill ${open ? 'pill-online' : 'pill-offline'}`}>
            {open ? 'Expediente Aberto: 07h às 17h' : 'Expediente Encerrado'}
          </span>
          <span className="mono totem-clock">
            {now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </header>

      <main className="totem-main">
        <h1>Retire sua senha de atendimento</h1>
        <p className="muted">
          Toque em uma das opções abaixo. Não é necessário informar CPF ou documentos.
        </p>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        {highlight && lastTicket && (
          <div className="totem-issued" role="status" aria-live="assertive">
            <span>Sua senha ({typeLabel(lastTicket.type)})</span>
            <strong className="mono">{lastTicket.code}</strong>
            <span>Aguarde ser chamado no painel</span>
          </div>
        )}

        <div className="totem-options">
          {Object.values(TICKET_TYPES).map((option) => (
            <TicketOptionCard
              key={option.code}
              type={option.code}
              title={option.title}
              description={option.description}
              disabled={loading}
              onSelect={handleSelect}
            />
          ))}
        </div>
      </main>

      <footer className="totem-footer">
        <span className="totem-footer-icon" aria-hidden="true">🎫</span>
        <span className="totem-footer-text">
          <small>Última senha emitida</small>
          <span>
            {lastTicket ? 'Aguarde ser chamado no painel' : 'Nenhuma senha emitida ainda'}
          </span>
        </span>
        <strong className="mono totem-footer-code">{lastTicket?.code ?? '—'}</strong>
      </footer>
    </div>
  )
}

export default TotemPage
