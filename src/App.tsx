import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './app/AppShell'
import { RequireRole } from './features/auth/RequireRole'
import { RouteFallback } from './shared/components/RouteFallback'

const LoginPage = lazy(() => import('./features/auth/LoginPage'))
const AdminDashboard = lazy(() => import('./features/admin/AdminDashboard'))
const QuestionImportPage = lazy(
  () => import('./features/admin/QuestionImportPage'),
)
const TestBuilderPage = lazy(() => import('./features/admin/TestBuilderPage'))
const TestListPage = lazy(() => import('./features/participant/TestListPage'))
const TestTakingPage = lazy(
  () => import('./features/participant/TestTakingPage'),
)
const ResultPage = lazy(() => import('./features/participant/ResultPage'))

export default function App() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<AppShell />}>
          <Route index element={<Navigate to="/participant/tests" replace />} />
          <Route
            path="/admin"
            element={
              <RequireRole role="admin">
                <AdminDashboard />
              </RequireRole>
            }
          />
          <Route
            path="/admin/questions"
            element={
              <RequireRole role="admin">
                <QuestionImportPage />
              </RequireRole>
            }
          />
          <Route
            path="/admin/tests/new"
            element={
              <RequireRole role="admin">
                <TestBuilderPage />
              </RequireRole>
            }
          />
          <Route
            path="/participant/tests"
            element={
              <RequireRole role="participant">
                <TestListPage />
              </RequireRole>
            }
          />
          <Route
            path="/participant/tests/:testId/take"
            element={
              <RequireRole role="participant">
                <TestTakingPage />
              </RequireRole>
            }
          />
          <Route
            path="/participant/results/:submissionId"
            element={
              <RequireRole role="participant">
                <ResultPage />
              </RequireRole>
            }
          />
          <Route path="/share/results/:submissionId" element={<ResultPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Suspense>
  )
}
