import type { ContactInput } from '@gl12/crm-contract'
import { useMutation } from '@tanstack/react-query'
import { ArrowLeft } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useInvalidateCompany } from '../api/hooks'
import { ContactForm } from '../components/ContactForm'
import { useToast } from '../components/toast-context'
import { Card, PageHeader } from '../components/ui'
import { useCrmConfig } from '../context/crm-context'
import { emptyContactForm } from '../lib/validation'

export function NewContactScreen() {
  const { client, path, user } = useCrmConfig()
  const navigate = useNavigate()
  const toast = useToast()
  const invalidate = useInvalidateCompany()
  const [initial] = useState(() => ({ ...emptyContactForm(), ownerId: user.uid }))
  const create = useMutation({
    mutationFn: (input: ContactInput) => client.contacts.create(input),
    onSuccess: (c) => {
      void invalidate('contacts')
      void invalidate('dashboard')
      toast.success(`Contato “${c.name}” criado.`)
      navigate(path(`contatos/${c.id}`), { replace: true })
    },
  })
  return (
    <div className="mx-auto w-full max-w-4xl">
      <Link to={path('contatos')} className="mb-3 inline-flex items-center gap-1.5 text-[13px] font-medium text-muted hover:text-fg">
        <ArrowLeft className="size-3.5" aria-hidden />
        Contatos
      </Link>
      <PageHeader title="Novo contato" description="Campos com * são obrigatórios. Nada é enviado ao contato." />
      <Card className="p-4 sm:p-6">
        <ContactForm mode="create" initial={initial} onSubmit={(i) => create.mutate(i)} onCancel={() => navigate(-1)} submitting={create.isPending} serverError={create.error ?? undefined} />
      </Card>
    </div>
  )
}
