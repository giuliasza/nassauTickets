import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import AuthProvider from './context/AuthProvider'
import AttendancePage from './pages/AttendancePage'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import NotFoundPage from './pages/NotFoundPage'
import PanelPage from './pages/PanelPage'
import TotemPage from './pages/TotemPage'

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
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
