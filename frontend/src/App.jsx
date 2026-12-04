import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import ManagerLayout from './components/ManagerLayout'
import ProtectedRoute from './components/ProtectedRoute'
import { ROLES } from './context/authContext'
import AuthProvider from './context/AuthProvider'
import AttendancePage from './pages/AttendancePage'
import CountersPage from './pages/CountersPage'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import NotFoundPage from './pages/NotFoundPage'
import PanelPage from './pages/PanelPage'
import ReportsPage from './pages/ReportsPage'
import TotemPage from './pages/TotemPage'
import UsersPage from './pages/UsersPage'

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Telas em tela cheia (sem cabeçalho de navegação) */}
          <Route path="/totem" element={<TotemPage />} />
          <Route path="/painel" element={<PanelPage />} />
          <Route path="/login" element={<LoginPage />} />

          {/* Telas com cabeçalho padrão */}
          <Route element={<Layout />}>
            <Route path="/" element={<HomePage />} />
            <Route
              path="/atendimento"
              element={
                <ProtectedRoute>
                  <AttendancePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/gestor"
              element={
                <ProtectedRoute roles={[ROLES.GESTOR]}>
                  <ManagerLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="usuarios" replace />} />
              <Route path="usuarios" element={<UsersPage />} />
              <Route path="guiches" element={<CountersPage />} />
              <Route path="relatorios" element={<ReportsPage />} />
            </Route>
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
