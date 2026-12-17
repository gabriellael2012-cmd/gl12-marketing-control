import { ChevronRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { CompanyMark } from '../components/CompanyMark'
import { useCrmConfig, useSession } from '../context/crm-context'
import { ROLE_LABELS } from '../lib/permissions'

/** Escolha da empresa (a última escolhida fica lembrada neste navegador). */
export function CompanyPicker() {
  const { companies, selectCompany } = useSession()
  const { path, user } = useCrmConfig()
  const navigate = useNavigate()
  return (
    <div>
      <h1 className="text-xl font-semibold tracking-tight text-fg">Escolha a empresa</h1>
      <p className="mt-1 text-sm text-muted">
        {user.email ? <>Entrou como {user.email}. </> : null}Os dados de cada empresa ficam separados.
      </p>
      <ul className="mt-6 flex flex-col gap-2" aria-label="Empresas">
        {companies.map((c) => (
          <li key={c.id}>
            <button
              type="button"
              onClick={() => {
                selectCompany(c.id)
                navigate(path())
              }}
              className="group flex w-full items-center gap-3 rounded-xl border border-line bg-surface p-3.5 text-left shadow-subtle transition-colors hover:border-line-strong hover:bg-hover"
            >
              <CompanyMark branding={c.branding} size="md" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-fg">{c.branding.displayName || c.name}</span>
                <span className="block text-[13px] text-muted">{ROLE_LABELS[c.role]}</span>
              </span>
              <ChevronRight className="size-4 text-muted transition-transform group-hover:translate-x-0.5" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
