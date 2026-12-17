import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import { AuthProvider } from './contexts/AuthContext'
import { isFirebaseConfigured } from './lib/firebase'
import FirebaseNotConfigured from './pages/FirebaseNotConfigured'
import Login from './pages/Login'

const CrmRoot = lazy(() => import('./pages/CrmRoot'))

export default function App() {
  if (!isFirebaseConfigured) return <FirebaseNotConfigured />
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/entrar" element={<Login />} />
          {/* Tudo o mais é o CRM (inclui /convite/:code e /plataforma), só para quem entrou. */}
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <Suspense fallback={<main className="min-h-dvh bg-bg" aria-busy="true" />}>
                  <CrmRoot />
                </Suspense>
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
