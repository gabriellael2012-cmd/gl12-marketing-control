import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import { AuthProvider } from './contexts/AuthContext'
import { isFirebaseConfigured } from './lib/firebase'
import FirebaseNotConfigured from './pages/FirebaseNotConfigured'
import Login from './pages/Login'

// O CRM é carregado sob demanda (deixa a tela de login leve).
const CrmRoot = lazy(() => import('./pages/CrmRoot'))

function App() {
  if (!isFirebaseConfigured) {
    return <FirebaseNotConfigured />
  }

  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/crm/*"
            element={
              <ProtectedRoute>
                <Suspense fallback={<main className="min-h-dvh bg-bg" aria-busy="true" />}>
                  <CrmRoot />
                </Suspense>
              </ProtectedRoute>
            }
          />
          {/* A página inicial agora leva direto ao CRM. */}
          <Route path="*" element={<Navigate to="/crm" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
