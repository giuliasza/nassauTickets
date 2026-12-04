import { useState } from 'react'
import { formatCounter, formatDateTime, formatTime, statusLabel, TICKET_TYPES } from '../../utils/tickets'

// Relatório detalhado: uma linha por senha emitida.
// Para senhas não atendidas, atendimento e guichê ficam em branco.
function DetailedReport({ items, period }) {
  // No relatório diário a data é a mesma em todas as linhas: mostra só o horário
  const formatMoment = period === 'daily' ? formatTime : formatDateTime
  const [typeFilter, setTypeFilter] = useState('')

  const visible = typeFilter ? items.filter((item) => item.type === typeFilter) : items

  return (
    <div className="report-section">
      <div className="report-toolbar">
        <div className="field">
          <label htmlFor="type-filter">Tipo de senha</label>
          <select id="type-filter" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            <option value="">Todos</option>
            {Object.values(TICKET_TYPES).map(({ code, label }) => (
              <option key={code} value={code}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <span className="muted">{visible.length} senha(s)</span>
      </div>

      {visible.length === 0 ? (
        <p className="muted">Nenhuma senha encontrada no período.</p>
      ) : (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Senha</th>
                <th>Tipo</th>
                <th>Status</th>
                <th>Emissão</th>
                <th>Atendimento</th>
                <th>Guichê</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((item) => (
                <tr key={item.code}>
                  <td className="mono">{item.code}</td>
                  <td>
                    <span className={`badge badge-${item.type}`}>{item.type}</span>
                  </td>
                  <td>{statusLabel(item.status)}</td>
                  <td className="mono">{formatMoment(item.issuedAt)}</td>
                  <td className="mono">{formatMoment(item.serviceAt)}</td>
                  <td className="mono">{formatCounter(item.counterNumber)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default DetailedReport
