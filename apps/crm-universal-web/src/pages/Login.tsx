import { clearSignOutNotice, peekSignOutNotice, SignInScreen } from '@gl12/crm-ui'
import { useEffect, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/auth-context'
import { useEmulators } from '../lib/firebase'

function NeutralMark() {
  return (
    <span aria-hidden className="inline-flex size-12 items-center justify-center rounded-xl bg-fg text-bg">
      <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
        <path d="M5 7h14M5 12h10M5 17h6" />
      </svg>
    </span>
  )
}

export default function Login() {
  const { login, signup, resetPassword, user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from
  const target = from && from.startsWith('/') ? from : '/'
  const fromInvite = target.startsWith('/convite/')
  const [notice] = useState(peekSignOutNotice)
  useEffect(() => clearSignOutNotice(), [])

  if (user) return <Navigate to={target} replace />

  return (
    <SignInScreen
      title="Entrar no CRM"
      subtitle={fromInvite ? 'Você recebeu um convite. Entre ou crie sua conta com o e-mail convidado.' : 'Entre com o seu e-mail e senha.'}
      mark={<NeutralMark />}
      notice={notice}
      initialMode={fromInvite ? 'signup' : 'signin'}
      onSignIn={async (email, password) => {
        await login(email, password)
        navigate(target, { replace: true })
      }}
      onSignUp={async (email, password, displayName) => {
        await signup(email, password, displayName)
        navigate(target, { replace: true })
      }}
      onResetPassword={resetPassword}
      footer={useEmulators ? 'Modo emulador: login local de teste, sem dados reais.' : undefined}
    />
  )
}
