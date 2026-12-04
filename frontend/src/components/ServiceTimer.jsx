import { useClock } from '../hooks/useClock'
import { formatDuration, SERVICE_TARGET_MINUTES } from '../utils/tickets'

// Cronômetro do atendimento comparado com a meta de tempo do tipo de senha
function ServiceTimer({ startedAt, type }) {
  const now = useClock()
  const elapsed = (now - new Date(startedAt)) / 1000
  const target = SERVICE_TARGET_MINUTES[type] * 60
  const overTarget = elapsed > target
  const percent = Math.min(100, (elapsed / target) * 100)

  return (
    <div className={`service-timer ${overTarget ? 'service-timer-over' : ''}`}>
      <div className="service-timer-values">
        <span>Tempo de atendimento</span>
        <strong className="mono">{formatDuration(elapsed)}</strong>
        <span className="mono">meta {formatDuration(target)}</span>
      </div>
      <div
        className="service-timer-bar"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(percent)}
        aria-label="Tempo de atendimento em relação à meta"
      >
        <span style={{ width: `${percent}%` }} />
      </div>
      {overTarget && <small>Tempo acima da meta para este tipo de senha.</small>}
    </div>
  )
}

export default ServiceTimer
