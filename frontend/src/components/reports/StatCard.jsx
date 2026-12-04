// Indicador numérico em destaque (KPI)
function StatCard({ label, value, hint }) {
  return (
    <div className="stat-card">
      <span className="stat-card-label">{label}</span>
      <strong className="stat-card-value">{value}</strong>
      {hint && <span className="stat-card-hint">{hint}</span>}
    </div>
  )
}

export default StatCard
