import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import NotFoundPage from './pages/NotFoundPage'
import TotemPage from './pages/TotemPage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Telas em tela cheia (sem cabeçalho de navegação) */}
        <Route path="/totem" element={<TotemPage />} />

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
