import { useEffect, useState } from 'react'
import FormField from '../components/FormField'
import StatusToggle from '../components/StatusToggle'
import { createCounter, listCounters, updateCounter } from '../services/counterService'
import { formatCounter } from '../utils/tickets'

function CountersPage() {
  const [counters, setCounters] = useState([])
  const [loading, setLoading] = useState(true)
  const [number, setNumber] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    listCounters()
      .then(setCounters)
      .catch((err) => setMessage({ type: 'error', text: err.message }))
      .finally(() => setLoading(false))
  }, [])

  async function handleSubmit(event) {
    event.preventDefault()
    const value = Number(number)
    if (!Number.isInteger(value) || value < 1) {
      setError('Informe um número inteiro maior que zero.')
      return
    }

    setSaving(true)
    setMessage(null)
    try {
      await createCounter(value)
      setCounters(await listCounters())
      setNumber('')
      setMessage({ type: 'success', text: `Guichê ${formatCounter(value)} cadastrado.` })
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    } finally {
      setSaving(false)
    }
  }

  async function toggleActive(counter) {
    setMessage(null)
    try {
      const updated = await updateCounter(counter._id, { active: !counter.active })
      setCounters((current) => current.map((c) => (c._id === updated._id ? updated : c)))
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    }
  }

  return (
    <div className="manager-grid">
      <form className="card" onSubmit={handleSubmit} noValidate>
        <h2>Novo guichê</h2>
        <FormField
          id="number"
          name="number"
          type="number"
          min="1"
          label="Número do guichê"
          value={number}
          onChange={(event) => {
            setNumber(event.target.value)
            setError('')
          }}
          error={error}
        />
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Salvando...' : 'Cadastrar'}
        </button>
      </form>

      <div className="card">
        <h2>Guichês cadastrados</h2>
        <p className="muted">Guichês inativos não aparecem para os atendentes.</p>
        {message && <div className={`alert alert-${message.type}`}>{message.text}</div>}

        {loading ? (
          <p className="muted">Carregando...</p>
        ) : counters.length === 0 ? (
          <p className="muted">Nenhum guichê cadastrado.</p>
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Guichê</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {counters.map((counter) => (
                  <tr key={counter._id}>
                    <td className="mono">
                      <strong>Guichê {formatCounter(counter.number)}</strong>
                    </td>
                    <td>
                      <StatusToggle active={counter.active} onToggle={() => toggleActive(counter)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default CountersPage
