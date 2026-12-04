import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import NotFoundPage from './pages/NotFoundPage'
import PanelPage from './pages/PanelPage'
import TotemPage from './pages/TotemPage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Telas em tela cheia (sem cabeçalho de navegação) */}
        <Route path="/totem" element={<TotemPage />} />
        <Route path="/painel" element={<PanelPage />} />

        {/* Telas com cabeçalho padrão */}
        <Route element={<Layout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
