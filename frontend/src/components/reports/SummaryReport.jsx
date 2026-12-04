import { formatMinutes, TICKET_TYPES } from '../../utils/tickets'
import StatCard from './StatCard'

// Resumo: quantitativos gerais, por prioridade, tempo médio e desempenho por atendente
function SummaryReport({ data }) {
  const average = data.averageServiceMinutes

  return (
    <div className="report-section">
      <div className="stat-grid">
        <StatCard label="Senhas emitidas" value={data.totalIssued} />
        <StatCard label="Senhas atendidas" value={data.totalAttended} />
        <StatCard
          label="Não compareceram"
          value={data.noShowCount}
          hint={`${data.abandonmentRatePercent.toLocaleString('pt-BR')}% das emitidas`}
        />
        <StatCard label="Tempo médio de atendimento" value={formatMinutes(average.overall)} />
      </div>

      <h3>Por prioridade</h3>
      <div className="table-wrapper">
        <table className="table">
          <thead>
            <tr>
              <th>Tipo</th>
              <th className="num">Emitidas</th>
              <th className="num">Atendidas</th>
              <th className="num">Tempo médio</th>
              <th className="num">Meta</th>
              <th>Situação</th>
            </tr>
          </thead>
          <tbody>
            {Object.values(TICKET_TYPES).map(({ code, label }) => {
              const attended = data.attendedByType[code]
              const withinTarget = average[code] <= average.targets[code]
              return (
                <tr key={code}>
                  <td>
                    <span className={`badge badge-${code}`}>{code}</span> {label}
                  </td>
                  <td className="num">{data.issuedByType[code]}</td>
                  <td className="num">{attended}</td>
                  <td className="num">{attended > 0 ? formatMinutes(average[code]) : '—'}</td>
                  <td className="num">{formatMinutes(average.targets[code])}</td>
                  <td>
                    {attended === 0 ? (
                      <span className="muted">Sem atendimentos</span>
                    ) : (
                      <span className={`pill ${withinTarget ? 'pill-online' : 'pill-warning'}`}>
                        {withinTarget ? 'Dentro da meta' : 'Acima da meta'}
                      </span>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <h3>Desempenho por atendente</h3>
      {data.performanceByAttendant.length === 0 ? (
        <p className="muted">Nenhum atendimento finalizado no período.</p>
      ) : (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Atendente</th>
                <th className="num">Atendimentos</th>
                <th className="num">Tempo médio</th>
              </tr>
            </thead>
            <tbody>
              {data.performanceByAttendant.map((item) => (
                <tr key={item.attendantName}>
                  <td>{item.attendantName}</td>
                  <td className="num">{item.attendedCount}</td>
                  <td className="num">{formatMinutes(item.averageMinutes)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default SummaryReport
