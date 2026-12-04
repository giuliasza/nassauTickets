import { useEffect, useRef, useState } from 'react'
import PreviousCallItem from '../components/PreviousCallItem'
import { useClock } from '../hooks/useClock'
import { useLatestCalls } from '../hooks/useLatestCalls'
import { announceCall, callText, unlockAudio } from '../services/speechService'
import { formatCounter, typeLabel } from '../utils/tickets'
import './PanelPage.css'

// Identifica uma chamada: muda quando há nova senha ou quando ela é chamada novamente
function callKey(call) {
  return call ? `${call.id}-${call.lastCalledAt}` : null
}

function PanelPage() {
  const now = useClock()
  const { calls, online, loaded } = useLatestCalls(3000)
  const [soundEnabled, setSoundEnabled] = useState(false)
  const [flash, setFlash] = useState(false)
  const lastKeyRef = useRef(undefined)

  const current = calls[0]
  const previous = calls.slice(1, 5)
  const currentKey = callKey(current)

  // Dispara áudio + animação sempre que a chamada mais recente mudar
  useEffect(() => {
    if (!loaded) return
    const isFirstLoad = lastKeyRef.current === undefined
    if (currentKey === lastKeyRef.current) return
    lastKeyRef.current = currentKey

    // Ao abrir o painel não anuncia a chamada que já estava na tela
    if (isFirstLoad || !current) return

    setFlash(true)
    if (soundEnabled) announceCall(current)
    const id = setTimeout(() => setFlash(false), 3000)
    return () => clearTimeout(id)
  }, [loaded, currentKey, current, soundEnabled])

  function handleEnableSound() {
    unlockAudio()
    setSoundEnabled(true)
  }

  return (
    <div className="panel">
      <header className="panel-header">
        <div className="panel-title">
          <span className="brand-mark" aria-hidden="true">nT</span>
          <h1>Painel de Chamadas · Laboratório UNINASSAU</h1>
        </div>
        <div className="panel-header-info">
          <span className={`pill ${online ? 'pill-online-dark' : 'pill-offline-dark'}`}>
            {online ? 'Servidor Online' : 'Servidor Offline'}
          </span>
          <span className="mono panel-datetime">
            {now.toLocaleDateString('pt-BR')} •{' '}
            {now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </header>

      {!online && (
        <div className="panel-offline" role="alert">
          Serviço temporariamente indisponível — tentando reconectar...
        </div>
      )}

      <div className="panel-body">
        <section
          className={`panel-current ${flash ? 'panel-current-flash' : ''}`}
          aria-live="polite"
        >
          {current ? (
            <>
              <div className="panel-current-top">
                <span className={`panel-tag panel-tag-${current.type}`}>
                  {typeLabel(current.type)}
                  {current.isLastCall && ' · Última chamada'}
                </span>
                <span className="panel-speech">🔊 {callText(current)}</span>
              </div>

              <div className="panel-current-ticket">
                <span className="panel-label">Senha atual</span>
                <strong className="mono panel-code">{current.code}</strong>
              </div>

              <div className="panel-current-counter">
                <span className="panel-label">Dirija-se ao</span>
                <strong className="panel-counter">
                  Guichê {formatCounter(current.counterNumber)}
                </strong>
              </div>
            </>
          ) : (
            <div className="panel-empty">
              <span className="panel-label">Aguardando chamadas</span>
              <p>{loaded ? 'Nenhuma senha foi chamada ainda.' : 'Carregando...'}</p>
            </div>
          )}
        </section>

        <aside className="panel-history">
          <h2>Chamadas anteriores</h2>
          {previous.length > 0 ? (
            <ul>
              {previous.map((call) => (
                <PreviousCallItem key={call.id} call={call} />
              ))}
            </ul>
          ) : (
            <p className="panel-history-empty">Sem chamadas anteriores.</p>
          )}
        </aside>
      </div>

      {!soundEnabled && (
        <button type="button" className="panel-sound-btn" onClick={handleEnableSound}>
          🔊 Ativar som das chamadas
        </button>
      )}
    </div>
  )
}

export default PanelPage
