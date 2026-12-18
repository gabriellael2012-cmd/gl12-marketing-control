import { clearSignOutNotice, peekSignOutNotice, SignInScreen } from '@gl12/crm-ui'
import { useEffect, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import Gl12Mark from '../components/Gl12Mark'
import { useAuth } from '../contexts/auth-context'
import { useEmulators } from '../lib/firebase'

export default function Login() {
  const { login, signup, resetPassword, user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from
  const target = from && from.startsWith('/') ? from : '/crm'
  // Só quem chega por um link de convite pode criar conta (o servidor confere o convite e o e-mail).
  const fromInvite = target.startsWith('/crm/convite/')
  const [notice] = useState(peekSignOutNotice)
  useEffect(() => clearSignOutNotice(), [])

  if (user) return <Navigate to={target} replace />

  return (
    <SignInScreen
      title="GL12 Consulting CRM"
      subtitle={fromInvite ? 'Você recebeu um convite. Entre ou crie sua conta com o e-mail convidado.' : 'Entre com o seu e-mail e senha.'}
      mark={<Gl12Mark />}
      notice={notice}
      initialMode={fromInvite ? 'signup' : 'signin'}
      onSignIn={async (email, password) => {
        await login(email, password)
        navigate(target, { replace: true })
      }}
      onSignUp={
        fromInvite
          ? async (email, password, displayName) => {
              await signup(email, password, displayName)
              navigate(target, { replace: true })
            }
          : undefined
      }
      onResetPassword={resetPassword}
      footer={useEmulators ? 'Modo emulador: login local de teste, sem dados reais.' : 'Acesso restrito à equipe GL12.'}
    />
  )
}
