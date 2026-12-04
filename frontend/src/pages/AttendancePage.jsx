import { useEffect, useState } from 'react'
import CounterSelector from '../components/CounterSelector'
import ServiceTimer from '../components/ServiceTimer'
import TicketStatusSteps from '../components/TicketStatusSteps'
import { useAuth } from '../hooks/useAuth'
import { listCounters } from '../services/counterService'
import {
  callNext,
  finishService,
  getActiveTicket,
  markNoShow,
  recallTicket,
  startService,
} from '../services/ticketService'
import { formatCounter, formatTime, statusLabel, typeLabel } from '../utils/tickets'
import './AttendancePage.css'

const COUNTER_KEY = 'nassau.counterId'

function AttendancePage() {
  const { user } = useAuth()
  const [counters, setCounters] = useState([])
  const [counter, setCounter] = useState(null)
  const [ticket, setTicket] = useState(null)
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState(null) // { type: 'success' | 'warning' | 'error', text }

  // Carrega os guichês e recupera a senha em aberto (caso a página tenha sido recarregada)
  useEffect(() => {
    let active = true

    async function load() {
      try {
        const [counterList, activeTicket] = await Promise.all([listCounters(), getActiveTicket()])
        if (!active) return
        setCounters(counterList)

        const savedId = activeTicket?.counterId?._id ?? localStorage.getItem(COUNTER_KEY)
        const saved = counterList.find((c) => c._id === savedId && c.active)
        if (saved) setCounter(saved)
        if (activeTicket) setTicket(activeTicket)
      } catch (err) {
        if (active) setMessage({ type: 'error', text: err.message })
      } finally {
        if (active) setLoading(false)
      }
    }

    load()
    return () => {
      active = false
    }
  }, [])

  function selectCounter(selected) {
    localStorage.setItem(COUNTER_KEY, selected._id)
    setCounter(selected)
    setMessage(null)
  }

  function changeCounter() {
    localStorage.removeItem(COUNTER_KEY)
    setCounter(null)
  }

  // Executa uma ação da API controlando o estado "ocupado" e as mensagens
  async function run(action) {
    setBusy(true)
    setMessage(null)
    try {
      await action()
    } catch (err) {
      // Fila vazia não é erro, é apenas um aviso
      const isEmptyQueue = err.status === 404 && /fila/i.test(err.message)
      setMessage({ type: isEmptyQueue ? 'warning' : 'error', text: err.message })
    } finally {
      setBusy(false)
    }
  }

  function closeTicket(closed) {
    setTicket(null)
    setHistory((current) => [closed, ...current].slice(0, 8))
  }

  const handleCallNext = () =>
    run(async () => {
      const data = await callNext(counter._id)
      setTicket(data.ticket)
      setMessage({ type: 'success', text: `Senha ${data.ticket.code} chamada no painel.` })
    })

  const handleRecall = () =>
    run(async () => {
      setTicket(await recallTicket(ticket._id))
      setMessage({ type: 'warning', text: 'Senha chamada novamente (última chamada).' })
    })

  const handleStart = () =>
    run(async () => {
      setTicket(await startService(ticket._id))
    })

  const handleFinish = () =>
    run(async () => {
      const finished = await finishService(ticket._id)
      closeTicket(finished)
      setMessage({ type: 'success', text: `Atendimento da senha ${finished.code} finalizado.` })
    })

  const handleNoShow = () => {
    if (!window.confirm(`Confirmar que a senha ${ticket.code} não compareceu?`)) return
    run(async () => {
      const abandoned = await markNoShow(ticket._id)
      closeTicket(abandoned)
      setMessage({ type: 'warning', text: `Senha ${abandoned.code} marcada como não compareceu.` })
    })
  }

  if (loading) {
    return <p className="centered muted">Carregando...</p>
  }

  // 1º passo: escolher o guichê
  if (!counter) {
    return (
      <section>
        <h1>Selecione seu guichê</h1>
        <p className="muted">Olá, {user.name}. Escolha o guichê em que você vai atender.</p>
        {message && <div className={`alert alert-${message.type}`}>{message.text}</div>}
        <CounterSelector counters={counters} onSelect={selectCounter} />
      </section>
    )
  }

  return (
    <section className="attendance">
      <div className="attendance-header">
        <div>
          <span className="muted">Você está atendendo no</span>
          <h1 className="attendance-counter">Guichê {formatCounter(counter.number)}</h1>
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={changeCounter}
          disabled={Boolean(ticket) || busy}
          title={ticket ? 'Finalize a senha atual antes de trocar de guichê' : undefined}
        >
          Trocar guichê
        </button>
      </div>

      {message && (
        <div className={`alert alert-${message.type}`} role="status">
          {message.text}
        </div>
      )}

      <div className="attendance-grid">
        <div className="card attendance-current">
          {ticket ? (
            <>
              <div className="attendance-ticket-top">
                <span className={`badge badge-${ticket.type}`}>{typeLabel(ticket.type)}</span>
                {ticket.isLastCall && <span className="pill pill-warning">Última chamada</span>}
              </div>

              <strong className="mono attendance-code">{ticket.code}</strong>
              <p className="muted">
                {statusLabel(ticket.status)} · 1ª chamada às {formatTime(ticket.firstCalledAt)}
                {ticket.secondCalledAt && ` · 2ª chamada às ${formatTime(ticket.secondCalledAt)}`}
              </p>

              <TicketStatusSteps status={ticket.status} callCount={ticket.callCount} />

              {ticket.status === 'EM_ATENDIMENTO' && (
                <ServiceTimer startedAt={ticket.serviceStartedAt} type={ticket.type} />
              )}

              <div className="attendance-actions">
                {['CHAMADA', 'CHAMADA_NOVAMENTE'].includes(ticket.status) && (
                  <button type="button" className="btn btn-success" onClick={handleStart} disabled={busy}>
                    Iniciar atendimento
                  </button>
                )}
                {ticket.status === 'CHAMADA' && (
                  <button type="button" className="btn btn-amber" onClick={handleRecall} disabled={busy}>
                    Chamar novamente
                  </button>
                )}
                {ticket.status === 'CHAMADA_NOVAMENTE' && (
                  <button type="button" className="btn btn-danger" onClick={handleNoShow} disabled={busy}>
                    Não compareceu
                  </button>
                )}
                {ticket.status === 'EM_ATENDIMENTO' && (
                  <button type="button" className="btn btn-primary" onClick={handleFinish} disabled={busy}>
                    Finalizar atendimento
                  </button>
                )}
              </div>
            </>
          ) : (
            <div className="attendance-idle">
              <p className="muted">Nenhuma senha em atendimento.</p>
              <button
                type="button"
                className="btn btn-primary attendance-call-btn"
                onClick={handleCallNext}
                disabled={busy}
              >
                {busy ? 'Chamando...' : 'Chamar próxima senha'}
              </button>
              <small className="muted">
                Ordem de chamada: Prioritária → Exames/Geral → Prioritária → Exames/Geral
              </small>
            </div>
          )}
        </div>

        <aside className="card attendance-history">
          <h2>Atendimentos desta sessão</h2>
          {history.length === 0 ? (
            <p className="muted">Nenhum atendimento encerrado ainda.</p>
          ) : (
            <ul>
              {history.map((item) => (
                <li key={item._id}>
                  <span className="mono">{item.code}</span>
                  <span className={`history-status history-status-${item.status}`}>
                    {statusLabel(item.status)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </section>
  )
}

export default AttendancePage
