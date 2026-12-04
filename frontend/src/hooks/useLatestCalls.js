import { useEffect, useState } from 'react'
import { getLatestCalls } from '../services/panelService'

// Consulta periodicamente as 5 últimas chamadas.
// Em caso de falha do backend, mantém os últimos dados na tela,
// sinaliza `online = false` e continua tentando reconectar.
export function useLatestCalls(intervalMs = 3000) {
  const [calls, setCalls] = useState([])
  const [online, setOnline] = useState(true)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    let active = true
    let timeoutId

    async function load() {
      try {
        const data = await getLatestCalls()
        if (!active) return
        setCalls(data.latest ?? [])
        setOnline(true)
      } catch {
        if (!active) return
        setOnline(false)
      } finally {
        if (active) {
          setLoaded(true)
          timeoutId = setTimeout(load, intervalMs)
        }
      }
    }

    load()
    return () => {
      active = false
      clearTimeout(timeoutId)
    }
  }, [intervalMs])

  return { calls, online, loaded }
}
