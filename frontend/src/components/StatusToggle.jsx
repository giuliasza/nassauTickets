// Etiqueta de ativo/inativo + botão para alternar o status
function StatusToggle({ active, disabled, onToggle }) {
  return (
    <div className="status-toggle">
      <span className={`pill ${active ? 'pill-online' : 'pill-offline'}`}>
        {active ? 'Ativo' : 'Inativo'}
      </span>
      <button type="button" className="btn btn-secondary btn-sm" onClick={onToggle} disabled={disabled}>
        {active ? 'Desativar' : 'Ativar'}
      </button>
    </div>
  )
}

export default StatusToggle
