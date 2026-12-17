import type { Deal, Pipeline, Stage, StageKind } from '@gl12/crm-contract'
import { daysSince } from './format'

export const STAGE_KIND_LABELS: Record<StageKind, string> = { open: 'Em andamento', won: 'Ganho', lost: 'Perdido' }

export const defaultPipeline = (pipelines: Pipeline[] | undefined) => pipelines?.find((p) => p.isDefault) ?? pipelines?.[0]

export const firstOpenStage = (p: Pipeline | undefined) => p?.stages.find((s) => s.kind === 'open')

export function findStage(pipelines: Pipeline[] | undefined, pipelineId: string, stageId: string): Stage | undefined {
  return pipelines?.find((p) => p.id === pipelineId)?.stages.find((s) => s.id === stageId)
}

/** Padrão do servidor quando a etapa e a empresa não definem: 3 dias. */
export function staleLimit(stage: Stage | undefined, companyDefault: number | undefined): number {
  return stage?.staleDays ?? companyDefault ?? 3
}

/** Negócio aberto parado na etapa há mais dias que o limite. */
export function isStale(deal: Deal, stage: Stage | undefined, companyDefault: number | undefined, now = new Date()): boolean {
  if (deal.status !== 'open') return false
  return daysSince(deal.stageEnteredAt, now) >= staleLimit(stage, companyDefault)
}

/** Aplica a mudança de etapa localmente (atualização otimista do kanban). */
export function applyStageChange(deal: Deal, stage: Stage, lostReason?: string, now = new Date()): Deal {
  return {
    ...deal,
    stageId: stage.id,
    status: stage.kind,
    stageEnteredAt: now.toISOString(),
    ...(stage.kind === 'lost' ? { lostReason } : {}),
  }
}
