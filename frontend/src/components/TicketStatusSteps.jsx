import { statusLabel } from '../utils/tickets'

const STEPS = ['CHAMADA', 'CHAMADA_NOVAMENTE', 'EM_ATENDIMENTO', 'ATENDIDA']

// Linha do tempo da máquina de estados da senha
function TicketStatusSteps({ status, callCount }) {
  const currentIndex = STEPS.indexOf(status)

  return (
    <ol className="status-steps">
      {STEPS.map((step, index) => {
        // A 2ª chamada é opcional: se a senha foi atendida após 1 chamada, ela é "pulada"
        const skipped = step === 'CHAMADA_NOVAMENTE' && callCount < 2 && currentIndex > index
        let state = 'pending'
        if (index < currentIndex) state = skipped ? 'skipped' : 'done'
        if (index === currentIndex) state = 'current'

        return (
          <li key={step} className={`status-step status-step-${state}`}>
            <span className="status-step-dot" aria-hidden="true" />
            {statusLabel(step)}
          </li>
        )
      })}
    </ol>
  )
}

export default TicketStatusSteps
