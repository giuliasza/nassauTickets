import { formatCounter, typeLabel } from '../utils/tickets'

// Item da lista "Chamadas anteriores" do painel
function PreviousCallItem({ call }) {
  return (
    <li className="previous-call">
      <div>
        <strong className="mono previous-call-code">{call.code}</strong>
        <span className={`previous-call-type type-text-${call.type}`}>
          {typeLabel(call.type)}
        </span>
      </div>
      <span className="previous-call-counter">Guichê {formatCounter(call.counterNumber)}</span>
    </li>
  )
}

export default PreviousCallItem
