// Cartão tátil do totem para escolher o tipo de senha.
function TicketOptionCard({ type, title, description, disabled, onSelect }) {
  return (
    <button
      type="button"
      className={`ticket-option ticket-option-${type}`}
      onClick={() => onSelect(type)}
      disabled={disabled}
    >
      <span className="ticket-option-code" aria-hidden="true">{type}</span>
      <span className="ticket-option-text">
        <span className="ticket-option-title">{title}</span>
        <span className="ticket-option-desc">{description}</span>
      </span>
      <span className="ticket-option-arrow" aria-hidden="true">›</span>
    </button>
  )
}

export default TicketOptionCard
