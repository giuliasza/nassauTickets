import { useEffect, useState } from 'react'

// Retorna a data/hora atual, atualizada a cada `intervalMs`.
export function useClock(intervalMs = 1000) {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs)
    return () => clearInterval(id)
  }, [intervalMs])

  return now
}
