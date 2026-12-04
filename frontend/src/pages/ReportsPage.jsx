import { useEffect, useState } from 'react'
import AuditReport from '../components/reports/AuditReport'
import DetailedReport from '../components/reports/DetailedReport'
import ReportFilters from '../components/reports/ReportFilters'
import SummaryReport from '../components/reports/SummaryReport'
import { getAudit, getDetailed, getSummary } from '../services/reportService'
import { todayISO } from '../utils/tickets'
import './ReportsPage.css'

const TABS = [
  { id: 'summary', label: 'Resumo' },
  { id: 'detailed', label: 'Detalhado' },
  { id: 'audit', label: 'Auditoria' },
]

// "2026-12-03" -> "03/12/2026" | "2026-12" -> "12/2026"
function periodTitle({ period, date }) {
  const parts = date.split('-').reverse().join('/')
  return period === 'daily' ? `Relatório diário — ${parts}` : `Relatório mensal — ${parts}`
}

function ReportsPage() {
  const [filters, setFilters] = useState({ period: 'daily', date: todayISO('daily') })
  const [tab, setTab] = useState('summary')
  const [reports, setReports] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Busca os três relatórios em paralelo sempre que o filtro muda
  useEffect(() => {
    let active = true

    Promise.all([
      getSummary(filters.period, filters.date),
      getDetailed(filters.period, filters.date),
      getAudit(filters.period, filters.date),
    ])
      .then(([summary, detailed, audit]) => {
        if (active) {
          setReports({ period: filters.period, summary, detailed: detailed.items, audit: audit.items })
        }
      })
      .catch((err) => {
        if (active) setError(err.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [filters])

  // Aplica um novo filtro (o carregamento é disparado pelo useEffect acima)
  function applyFilters(next) {
    setLoading(true)
    setError('')
    setFilters(next)
  }

  return (
    <div className="reports">
      <ReportFilters initial={filters} loading={loading} onApply={applyFilters} />

      <h2 className="report-title">{periodTitle(filters)}</h2>

      <div className="segmented" role="tablist" aria-label="Tipo de relatório">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            className={tab === item.id ? 'active' : ''}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {reports && !error && (
        <div className={`card ${loading ? 'is-loading' : ''}`}>
          {tab === 'summary' && <SummaryReport data={reports.summary} />}
          {tab === 'detailed' && <DetailedReport items={reports.detailed} period={reports.period} />}
          {tab === 'audit' && <AuditReport items={reports.audit} period={reports.period} />}
        </div>
      )}
    </div>
  )
}

export default ReportsPage
