import { randomBytes } from 'node:crypto'
import type { Stage } from '@gl12/crm-contract'
import type { Ctx } from './context.js'
import { assertCan } from './permissions.js'
import type { CrmRepo, Writer } from './repo.js'
import { CrmError, type WithId } from './types.js'
import { parsePipeline, type ParsedStage } from './validate.js'

const MAX_PIPELINES = 20
export const newStageId = () => `st_${randomBytes(6).toString('base64url')}`

const toStage = (s: ParsedStage, id: string): Stage => ({
  id,
  name: s.name,
  kind: s.kind,
  ...(s.staleDays !== undefined ? { staleDays: s.staleDays } : {}),
  ...(s.messageTemplate ? { messageTemplate: s.messageTemplate } : {}),
})

/** Ordena para a tela: padrão primeiro, depois por criação. */
const sortPipelines = (rows: WithId[]) =>
  rows.sort((a, b) => Number(b.isDefault === true) - Number(a.isDefault === true) || String(a.createdAt).localeCompare(String(b.createdAt)))

/** Marca `keepId` como padrão e desmarca os outros (mesmo lote). */
async function unsetOtherDefaults(repo: CrmRepo, w: Writer, keepId: string) {
  for (const p of await repo.queryLoaded('crm_pipelines', (q) => q.where('isDefault', '==', true)))
    if (p.ref.id !== keepId) w.update('crm_pipelines', p, { isDefault: false })
}

export function pipelinesService(ctx: Ctx) {
  const { repo } = ctx

  return {
    async list() {
      return sortPipelines(await repo.query('crm_pipelines', (q) => q.limit(MAX_PIPELINES)))
    },

    async create(body: unknown) {
      const input = parsePipeline(body) // ids enviados na criação são ignorados: o servidor gera ids estáveis
      assertCan(ctx.actor, 'crm_pipelines', 'write') // só admin; antes de qualquer leitura
      const existing = await repo.query('crm_pipelines', (q) => q.limit(MAX_PIPELINES + 1))
      if (existing.length >= MAX_PIPELINES) throw new CrmError(409, `Limite de ${MAX_PIPELINES} funis por empresa.`)
      const isDefault = input.isDefault === true || existing.length === 0
      const w = repo.writer()
      const doc = w.create('crm_pipelines', { name: input.name, stages: input.stages.map((s) => toStage(s, newStageId())), isDefault })
      if (isDefault) await unsetOtherDefaults(repo, w, doc.id)
      await w.commit()
      return doc
    },

    /**
     * Substitui nome/etapas. Etapa com `id` mantém o id (negócios continuam nela); sem `id` é nova.
     * Remover etapa que ainda tem negócios → 409; mudar o tipo (open/won/lost) de etapa com negócios → 409.
     */
    async replace(id: string, body: unknown) {
      const input = parsePipeline(body)
      assertCan(ctx.actor, 'crm_pipelines', 'write')
      // Contagem e gravação na MESMA transação: um negócio movido para a etapa ao mesmo tempo (o movimento também
      // lê o funil dentro de uma transação) faz uma das duas operações repetir e ver o estado novo.
      return repo.transaction(async (t) => {
        const loaded = await t.load('crm_pipelines', id)
        const current = loaded.data.stages as Stage[]
        const currentById = new Map(current.map((s) => [s.id, s]))
        for (const s of input.stages) if (s.id && !currentById.has(s.id)) throw new CrmError(400, `Etapa desconhecida neste funil: ${s.id}.`)
        const kept = new Set(input.stages.map((s) => s.id).filter(Boolean))
        const dealsIn = (stageId: string) => t.count('crm_deals', (q) => q.where('pipelineId', '==', id).where('stageId', '==', stageId))
        for (const s of current) {
          if (!kept.has(s.id) && (await dealsIn(s.id)) > 0) throw new CrmError(409, `A etapa "${s.name}" ainda tem negócios. Mova-os antes de remover a etapa.`)
        }
        for (const s of input.stages) {
          const before = s.id ? currentById.get(s.id) : undefined
          if (before && before.kind !== s.kind && (await dealsIn(before.id)) > 0)
            throw new CrmError(409, `A etapa "${before.name}" tem negócios; mova-os antes de mudar o tipo da etapa.`)
        }
        const stages = input.stages.map((s) => toStage(s, s.id ?? newStageId()))
        const w = t.writer()
        const isDefault = input.isDefault === true || loaded.data.isDefault === true // sempre existe um funil padrão
        const after = w.update('crm_pipelines', loaded, { name: input.name, stages, isDefault, suggested: false })
        if (input.isDefault === true && loaded.data.isDefault !== true) await unsetOtherDefaults(repo, w, id)
        return after
      })
    },
  }
}
