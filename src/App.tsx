import { Navigate, Route, Routes } from 'react-router-dom'
import DesktopPage from './pages/DesktopPage'
import CaseStudyPage from './pages/CaseStudyPage'
import FontTestPage from './pages/FontTestPage'
import CaseStudyRoutePage from './sections/CaseStudies/CaseStudyPage'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<DesktopPage />} />
      <Route path="/font-test" element={<FontTestPage />} />
      <Route path="/work/:slug" element={<CaseStudyPage />} />
      <Route path="/work" element={<Navigate to="/" replace />} />
      <Route path="/case-studies/:slug" element={<CaseStudyRoutePage />} />
      <Route path="/case-studies" element={<Navigate to="/#case-studies" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
