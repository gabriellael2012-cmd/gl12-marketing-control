import { Lock } from 'lucide-react'
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, EmptyState } from '../components/ui'
import { useCompany, useCrmConfig } from '../context/crm-context'
import { type Action, can } from '../lib/permissions'

/** Bloqueia uma tela inteira para papéis sem permissão (o servidor também recusa). */
export function RequireAction({ action, children }: { action: Action; children: ReactNode }) {
  const { role } = useCompany()
  const { path } = useCrmConfig()
  const navigate = useNavigate()
  if (can(role, action)) return <>{children}</>
  return (
    <EmptyState
      className="mt-10"
      icon={<Lock aria-hidden />}
      title="Esta área não está disponível para o seu papel"
      description="Se você precisa dela, peça a um administrador da empresa."
      actions={<Button onClick={() => navigate(path())}>Voltar para Hoje</Button>}
    />
  )
}
