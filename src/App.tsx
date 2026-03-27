import { BrowserRouter, Navigate, Route, Routes, useParams } from 'react-router-dom'

import { AppShell } from '@/components/layout/AppShell'
import { AppBannerProvider } from '@/state/app-banner-context'
import CaseNewPage from '@/pages/CaseNewPage'
import CaseOutcomePage from '@/pages/CaseOutcomePage'
import DashboardPage from '@/pages/DashboardPage'
import DocumentExtractionPage from '@/pages/DocumentExtractionPage'
import IssuesPage from '@/pages/IssuesPage'
import ValidationWorkspacePage from '@/pages/ValidationWorkspacePage'

function LegacyDocumentRedirect() {
  const { planId } = useParams()
  return <Navigate to={`/case/${planId}/extraction`} replace />
}

function LegacyValidationRedirect() {
  const { planId } = useParams()
  return <Navigate to={`/case/${planId}/validation`} replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <AppBannerProvider>
        <Routes>
          <Route element={<AppShell />}>
            <Route index element={<DashboardPage />} />
            <Route path="case/new" element={<CaseNewPage />} />
            <Route path="case/:caseId/extraction" element={<DocumentExtractionPage />} />
            <Route
              path="case/:caseId/validation"
              element={<ValidationWorkspacePage />}
            />
            <Route path="case/:caseId/issues" element={<IssuesPage />} />
            <Route path="case/:caseId/outcome" element={<CaseOutcomePage />} />
            <Route path="document/:planId" element={<LegacyDocumentRedirect />} />
            <Route path="validation/:planId" element={<LegacyValidationRedirect />} />
            <Route path="issues" element={<Navigate to="/case/demo/issues" replace />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppBannerProvider>
    </BrowserRouter>
  )
}
