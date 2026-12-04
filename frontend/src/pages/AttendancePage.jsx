import { useAuth } from '../hooks/useAuth'

// Área do atendente (o fluxo de atendimento é implementado na próxima etapa)
function AttendancePage() {
  const { user } = useAuth()

  return (
    <section>
      <h1>Atendimento</h1>
      <p className="muted">Olá, {user.name}. Selecione um guichê para iniciar.</p>
    </section>
  )
}

export default AttendancePage
