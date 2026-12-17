import type { ContactListQuery, Deal, DealListQuery, MemberListItem, TaskScope } from '@gl12/crm-contract'
import { useInfiniteQuery, useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback, useMemo } from 'react'
import { useCompany, useCrmConfig } from '../context/crm-context'
import { memberLabel } from '../lib/member'

/** Chaves de cache: tudo que é da empresa começa com ['crm', companyId] (trocar de empresa não mistura dados). */
export const keys = {
  session: ['crm', 'session'] as const,
  company: (cid: string) => ['crm', cid] as const,
  contacts: (cid: string, q?: ContactListQuery) => (q ? (['crm', cid, 'contacts', q] as const) : (['crm', cid, 'contacts'] as const)),
  contact: (cid: string, id: string) => ['crm', cid, 'contact', id] as const,
  activities: (cid: string, id: string) => ['crm', cid, 'activities', id] as const,
  contentSources: (cid: string) => ['crm', cid, 'content-sources'] as const,
  pipelines: (cid: string) => ['crm', cid, 'pipelines'] as const,
  deals: (cid: string, q?: DealListQuery) => (q ? (['crm', cid, 'deals', q] as const) : (['crm', cid, 'deals'] as const)),
  deal: (cid: string, id: string) => ['crm', cid, 'deal', id] as const,
  tasks: (cid: string, scope?: string) => (scope ? (['crm', cid, 'tasks', scope] as const) : (['crm', cid, 'tasks'] as const)),
  suggestions: (cid: string) => ['crm', cid, 'suggestions'] as const,
  dashboard: (cid: string) => ['crm', cid, 'dashboard'] as const,
  settings: (cid: string) => ['crm', cid, 'settings'] as const,
  members: (cid: string) => ['crm', cid, 'members'] as const,
  invites: (cid: string) => ['crm', cid, 'invites'] as const,
  audit: (cid: string) => ['crm', cid, 'audit'] as const,
}

export function useCid() {
  return useCompany().company.id
}

export function useContactsInfinite(q: Omit<ContactListQuery, 'after'>, opts: { enabled?: boolean } = {}) {
  const { client } = useCrmConfig()
  const cid = useCid()
  return useInfiniteQuery({
    queryKey: keys.contacts(cid, q),
    queryFn: ({ pageParam }) => client.contacts.list({ ...q, limit: q.limit ?? 50, after: pageParam ?? undefined }),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.next,
    placeholderData: (prev) => prev,
    enabled: opts.enabled ?? true,
    // Cada página pode custar até 1000 leituras no Firestore: nada de recarregar só porque a janela ganhou foco.
    // Criar, editar, apagar e importar invalidam 'contacts', então a lista se atualiza depois dessas ações.
    staleTime: 2 * 60_000,
    refetchOnWindowFocus: false,
  })
}

export function useContact(id: string | undefined) {
  const { client } = useCrmConfig()
  const cid = useCid()
  return useQuery({ queryKey: keys.contact(cid, id ?? ''), queryFn: () => client.contacts.get(id!), enabled: Boolean(id) })
}

export function useActivities(contactId: string) {
  const { client } = useCrmConfig()
  const cid = useCid()
  return useQuery({ queryKey: keys.activities(cid, contactId), queryFn: async () => (await client.contacts.activities(contactId)).items })
}

export function useContentSources() {
  const { client } = useCrmConfig()
  const cid = useCid()
  return useQuery({ queryKey: keys.contentSources(cid), queryFn: async () => (await client.contentSources.list()).items, staleTime: 5 * 60_000 })
}

export function usePipelines() {
  const { client } = useCrmConfig()
  const cid = useCid()
  return useQuery({ queryKey: keys.pipelines(cid), queryFn: async () => (await client.pipelines.list()).items, staleTime: 5 * 60_000 })
}

/** Busca todas as páginas (até um teto) — usado no kanban e nos negócios de um contato. */
export function useAllDeals(q: Omit<DealListQuery, 'after' | 'limit'>, opts: { enabled?: boolean } = {}) {
  const { client } = useCrmConfig()
  const cid = useCid()
  return useQuery({
    queryKey: keys.deals(cid, q),
    enabled: opts.enabled ?? true,
    queryFn: async () => {
      const items: Deal[] = []
      let after: string | null = null
      let truncated = false
      for (let i = 0; i < 20; i++) {
        const page = await client.deals.list({ ...q, limit: 200, after: after ?? undefined })
        items.push(...page.items)
        after = page.next
        if (!after) break
        if (i === 19) truncated = true
      }
      return { items, truncated }
    },
  })
}

export function useTasks(scope: TaskScope, ownerId?: string) {
  const { client } = useCrmConfig()
  const cid = useCid()
  return useQuery({
    queryKey: [...keys.tasks(cid, scope), ownerId ?? ''],
    queryFn: async () => (await client.tasks.list({ scope, ownerId })).items,
  })
}

/** Tarefas de um contato (GET /tasks?contactId=, contrato v1.1). */
export function useContactTasks(contactId: string) {
  const { client } = useCrmConfig()
  const cid = useCid()
  return useQuery({
    queryKey: [...keys.tasks(cid, 'contact'), contactId],
    // o filtro local é só uma garantia caso um servidor antigo ignore contactId
    queryFn: async () => (await client.tasks.list({ scope: 'all', contactId })).items.filter((t) => t.contactId === contactId),
  })
}

export function useSuggestions() {
  const { client } = useCrmConfig()
  const cid = useCid()
  return useQuery({ queryKey: keys.suggestions(cid), queryFn: async () => (await client.suggestions.list()).items })
}

export function useDashboard() {
  const { client } = useCrmConfig()
  const cid = useCid()
  return useQuery({ queryKey: keys.dashboard(cid), queryFn: () => client.dashboard() })
}

export function useSettings() {
  const { client } = useCrmConfig()
  const cid = useCid()
  return useQuery({ queryKey: keys.settings(cid), queryFn: () => client.settings.get(), staleTime: 5 * 60_000 })
}

export function useMembers() {
  const { client } = useCrmConfig()
  const cid = useCid()
  return useQuery({ queryKey: keys.members(cid), queryFn: async () => (await client.members.list()).items, staleTime: 5 * 60_000, retry: false })
}

/** Nome legível de um responsável (uid → "Você", nome, e-mail ou "Outro membro"). */
export function useMemberName() {
  const { user } = useCrmConfig()
  const members = useMembers()
  const byUid = useMemo(() => new Map((members.data ?? []).map((m: MemberListItem) => [m.uid, m])), [members.data])
  return useCallback(
    (uid: string | undefined | null, opts: { you?: boolean } = { you: true }) => {
      if (!uid) return 'Sem responsável'
      if (uid === user.uid && opts.you !== false) return 'Você'
      const m = byUid.get(uid)
      return memberLabel(m)
    },
    [byUid, user.uid],
  )
}

export function useInvalidateCompany() {
  const qc = useQueryClient()
  const cid = useCid()
  return useCallback((...parts: string[]) => qc.invalidateQueries({ queryKey: ['crm', cid, ...parts] }), [qc, cid])
}
