import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import { ToastProvider } from './components/Toast'
import DashboardPage  from './pages/DashboardPage'
import IngestPage     from './pages/IngestPage'
import BrowserPage    from './pages/BrowserPage'
import SelectionPage  from './pages/SelectionPage'
import GenerationPage from './pages/GenerationPage'
import StalenessPage  from './pages/StalenessPage'

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <div className="app-shell">
          <Sidebar />
          <main className="main-content">
            <Routes>
              <Route path="/"           element={<DashboardPage />} />
              <Route path="/ingest"     element={<IngestPage />} />
              <Route path="/browse"     element={<BrowserPage />} />
              <Route path="/selections" element={<SelectionPage />} />
              <Route path="/generate"   element={<GenerationPage />} />
              <Route path="/staleness"  element={<StalenessPage />} />
              <Route path="*"           element={<Navigate to="/" />} />
            </Routes>
          </main>
        </div>
      </ToastProvider>
    </BrowserRouter>
  )
}
