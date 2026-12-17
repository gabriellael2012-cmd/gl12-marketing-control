import { Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge } from './ui'

/**
 * Selo do funil criado automaticamente como sugestão (Pipeline.suggested, contrato v1.1).
 * Some sozinho quando o funil é editado (o servidor grava suggested = false).
 */
export function SuggestedPipelineBadge({ editTo }: { editTo?: string }) {
  const icon = <Sparkles className="size-3" aria-hidden />
  if (editTo)
    return (
      <Link to={editTo} className="inline-flex rounded-md hover:opacity-85" title="Funil criado como sugestão. Ajuste as etapas ao seu processo.">
        <Badge tone="info" icon={icon}>
          Sugestão — edite as etapas
        </Badge>
      </Link>
    )
  return (
    <Badge tone="info" icon={icon} title="Funil criado como sugestão; um administrador pode ajustar as etapas.">
      Funil sugerido
    </Badge>
  )
}
