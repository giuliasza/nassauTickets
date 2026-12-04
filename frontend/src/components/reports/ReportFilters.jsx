import { useState } from 'react'
import { todayISO } from '../../utils/tickets'

// Filtro de período (diário/mensal) + data. Só aplica ao enviar o formulário.
function ReportFilters({ initial, loading, onApply }) {
  const [period, setPeriod] = useState(initial.period)
  const [date, setDate] = useState(initial.date)

  function handlePeriodChange(event) {
    const nextPeriod = event.target.value
    setPeriod(nextPeriod)
    // Ajusta o formato da data ao trocar o período
    setDate(todayISO(nextPeriod))
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (date) onApply({ period, date })
  }

  return (
    <form className="report-filters" onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="period">Período</label>
        <select id="period" value={period} onChange={handlePeriodChange}>
          <option value="daily">Diário</option>
          <option value="monthly">Mensal</option>
        </select>
      </div>

      <div className="field">
        <label htmlFor="date">{period === 'daily' ? 'Dia' : 'Mês'}</label>
        <input
          id="date"
          type={period === 'daily' ? 'date' : 'month'}
          value={date}
          max={todayISO(period)}
          onChange={(event) => setDate(event.target.value)}
          required
        />
      </div>

      <button type="submit" className="btn btn-primary" disabled={loading}>
        {loading ? 'Carregando...' : 'Gerar relatório'}
      </button>
      <button type="button" className="btn btn-secondary" onClick={() => window.print()}>
        Imprimir
      </button>
    </form>
  )
}

export default ReportFilters
