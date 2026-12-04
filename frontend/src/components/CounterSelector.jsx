import { formatCounter } from '../utils/tickets'

// Lista de guichês para o atendente escolher onde vai atender
function CounterSelector({ counters, onSelect }) {
  const activeCounters = counters.filter((counter) => counter.active)

  if (activeCounters.length === 0) {
    return <p className="muted">Nenhum guichê ativo cadastrado. Procure o gestor.</p>
  }

  return (
    <div className="counter-grid">
      {activeCounters.map((counter) => (
        <button
          key={counter._id}
          type="button"
          className="counter-option"
          onClick={() => onSelect(counter)}
        >
          <small>Guichê</small>
          <strong>{formatCounter(counter.number)}</strong>
        </button>
      ))}
    </div>
  )
}

export default CounterSelector
