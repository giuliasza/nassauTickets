import { formatCounter, formatDateTime, formatTime, statusLabel } from '../../utils/tickets'

// Auditoria: quem chamou, em qual guichê e os horários de cada etapa do atendimento
function AuditReport({ items, period }) {
  // No relatório diário a data é a mesma em todas as linhas: mostra só o horário
  const formatMoment = period === 'daily' ? formatTime : formatDateTime

  if (items.length === 0) {
    return <p className="muted report-section">Nenhuma chamada registrada no período.</p>
  }

  return (
    <div className="report-section table-wrapper">
      <table className="table">
        <thead>
          <tr>
            <th>Atendente</th>
            <th>Guichê</th>
            <th>Senha</th>
            <th>Status</th>
            <th>1ª chamada</th>
            <th>2ª chamada</th>
            <th>Início</th>
            <th>Finalização</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.code}>
              <td>{item.attendant}</td>
              <td className="mono">{formatCounter(item.counterNumber)}</td>
              <td className="mono">{item.code}</td>
              <td>{statusLabel(item.status)}</td>
              <td className="mono">{formatMoment(item.firstCalledAt)}</td>
              <td className="mono">{formatMoment(item.secondCalledAt)}</td>
              <td className="mono">{formatMoment(item.serviceStartedAt)}</td>
              <td className="mono">{formatMoment(item.serviceFinishedAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default AuditReport
