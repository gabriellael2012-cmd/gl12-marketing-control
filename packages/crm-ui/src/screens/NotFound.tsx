import { Compass } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button, EmptyState } from '../components/ui'
import { useCrmConfig } from '../context/crm-context'

export function NotFoundScreen() {
  const { path } = useCrmConfig()
  const navigate = useNavigate()
  return (
    <EmptyState
      className="mt-10"
      icon={<Compass aria-hidden />}
      title="Página não encontrada"
      description="O endereço pode estar errado ou a página foi movida."
      actions={<Button onClick={() => navigate(path())}>Ir para Hoje</Button>}
    />
  )
}
