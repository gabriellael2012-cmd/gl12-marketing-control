import { SignInScreen } from '@gl12/crm-ui'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import Gl12Mark from '../components/Gl12Mark'
import { useAuth } from '../contexts/auth-context'
import { useEmulators } from '../lib/firebase'

export default function Login() {
  const { login, user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from
  const target = from && from.startsWith('/') ? from : '/crm'

  if (user) return <Navigate to={target} replace />

  return (
    <SignInScreen
      title="GL12 CRM"
      subtitle="Entre com o seu e-mail e senha."
      mark={<Gl12Mark />}
      onSignIn={async (email, password) => {
        await login(email, password)
        navigate(target, { replace: true })
      }}
      footer={useEmulators ? 'Modo emulador: login local de teste, sem dados reais.' : 'Acesso restrito à equipe GL12.'}
    />
  )
}
