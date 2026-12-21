import { parse } from 'csv-parse/sync'
import type { ContactInput, ImportCommitResponse, ImportPreviewResponse, ImportRowResult } from '@gl12/crm-contract'
import { CHANNELS } from '@gl12/crm-contract'
import { memberChecker, type Ctx } from './context.js'
import { assertRole, NO_OWNER } from './permissions.js'
import { CrmError } from './types.js'
import { normalizeText, obj, parseContact, type ParsedContact } from './validate.js'

export const MAX_CSV_BYTES = 2 * 1024 * 1024
export const MAX_IMPORT_ROWS = 2000
const MAPPABLE = ['name', 'phone', 'email', 'instagram', 'companyName', 'jobTitle', 'city', 'tags'] as const
type Mappable = (typeof MAPPABLE)[number]
const DUP_FIELDS = ['phone', 'email', 'instagram'] as const

/** Separador: o que aparecer mais na linha de cabeçalho (fora de aspas) entre ';' e ','. */
export function detectDelimiter(text: string): ';' | ',' {
  let semi = 0, comma = 0, quoted = false
  for (const ch of text) {
    if (ch === '"') quoted = !quoted
    else if (!quoted && (ch === '\n' || ch === '\r')) break
    else if (!quoted && ch === ';') semi++
    else if (!quoted && ch === ',') comma++
  }
  return semi > comma ? ';' : ','
}

export function parseCsv(csv: string): { columns: string[]; rows: string[][] } {
  if (new TextEncoder().encode(csv).length > MAX_CSV_BYTES) throw new CrmError(413, 'Arquivo maior que 2 MB.')
  const text = csv.replace(/^\uFEFF/, '')
  if (!text.trim()) throw new CrmError(400, 'Arquivo vazio.')
  let records: string[][]
  try {
    records = parse(text, { delimiter: detectDelimiter(text), bom: true, relax_column_count: true, skip_empty_lines: true, trim: true }) as string[][]
  } catch {
    throw new CrmError(400, 'Não foi possível ler o CSV (confira aspas e separador).')
  }
  const [header, ...rows] = records
  const columns = (header ?? []).map((c) => c.trim())
  if (!columns.length || columns.every((c) => !c)) throw new CrmError(400, 'O CSV precisa de uma linha de cabeçalho.')
  if (new Set(columns).size !== columns.length) throw new CrmError(400, 'Há colunas com o mesmo nome no cabeçalho.')
  if (rows.length > MAX_IMPORT_ROWS) throw new CrmError(400, `Máximo de ${MAX_IMPORT_ROWS} linhas por importação.`)
  return { columns, rows }
}

/** Busca no banco contatos existentes com os mesmos telefone/e-mail/Instagram (consultas `in` de até 30 valores). */
async function existingDuplicates(ctx: Ctx, rows: ParsedContact[]) {
  const found = new Map<string, string>() // "campo:valor" → id do contato
  for (const field of DUP_FIELDS) {
    const values = [...new Set(rows.map((r) => r[field]).filter((v): v is string => !!v))]
    const chunks: string[][] = []
    for (let i = 0; i < values.length; i += 30) chunks.push(values.slice(i, i + 30))
    const results = await Promise.all(chunks.map((chunk) => ctx.repo.query('crm_contacts', (q) => q.where(field, 'in', chunk))))
    for (const c of results.flat()) found.set(`${field}:${c[field]}`, c.id)
  }
  return found
}

function withinFileDuplicates<T>(rows: Array<{ data?: ParsedContact; ref: T }>) {
  const firstSeen = new Map<string, T>()
  const dupOf = new Map<number, T>()
  rows.forEach((r, i) => {
    if (!r.data) return
    for (const field of DUP_FIELDS) {
      const v = r.data[field]
      if (!v) continue
      const k = `${field}:${v}`
      const prev = firstSeen.get(k)
      if (prev !== undefined) { if (!dupOf.has(i)) dupOf.set(i, prev) } else firstSeen.set(k, r.ref)
    }
  })
  return dupOf
}

const firstDbDup = (found: Map<string, string>, d: ParsedContact) => {
  for (const f of DUP_FIELDS) { const v = d[f]; if (v && found.has(`${f}:${v}`)) return found.get(`${f}:${v}`) }
  return undefined
}

export function importService(ctx: Ctx) {
  const { repo, actor } = ctx
  const members = memberChecker(ctx)
  const sourceCache = new Map<string, Promise<boolean>>()
  const sourceExists = (id: string) => {
    let p = sourceCache.get(id)
    if (!p) { p = repo.get('crm_content_sources', id).then(() => true, () => false); sourceCache.set(id, p) }
    return p
  }

  return {
    /** Prévia: nada é gravado. Linha = número da linha no arquivo (cabeçalho é a linha 1). */
    async preview(body: unknown): Promise<ImportPreviewResponse> {
      assertRole(actor, 'admin', 'gestor')
      const b = obj(body)
      if (typeof b.csv !== 'string') throw new CrmError(400, 'csv é obrigatório (texto do arquivo).')
      const { columns, rows } = parseCsv(b.csv)
      const mapping = obj(b.mapping ?? {}) as Partial<Record<Mappable, unknown>>
      for (const [field, col] of Object.entries(mapping)) {
        if (!(MAPPABLE as readonly string[]).includes(field)) throw new CrmError(400, `Campo de destino desconhecido: ${field}.`)
        if (col !== undefined && col !== '' && (typeof col !== 'string' || !columns.includes(col))) throw new CrmError(400, `Coluna "${String(col)}" não existe no arquivo.`)
      }
      if (!mapping.name) throw new CrmError(400, 'Escolha a coluna do nome.')
      const d = obj(b.defaults)
      if (typeof d.channel !== 'string' || !(CHANNELS as readonly string[]).includes(d.channel)) throw new CrmError(400, `Origem (canal) padrão é obrigatória: ${CHANNELS.join(', ')}.`)
      if (typeof d.consentText !== 'string' || !d.consentText.trim() || d.consentText.length > 500 || typeof d.consentGiven !== 'boolean')
        throw new CrmError(400, 'Informe o consentimento (texto de como/onde foi obtido e se foi dado).')
      if (d.contentSourceId !== undefined && d.contentSourceId !== '' && (typeof d.contentSourceId !== 'string' || !(await sourceExists(d.contentSourceId))))
        throw new CrmError(400, 'Origem de conteúdo inexistente nesta empresa.')
      const ownerId = actor.role === 'atendente' ? actor.uid : typeof d.ownerId === 'string' ? d.ownerId : NO_OWNER
      await members.assertOwner(ownerId)

      const idx = Object.fromEntries(Object.entries(mapping).filter(([, c]) => c).map(([f, c]) => [f, columns.indexOf(c as string)])) as Partial<Record<Mappable, number>>
      const parsed = rows.map((cells, i) => {
        const cell = (f: Mappable) => (idx[f] !== undefined ? (cells[idx[f]!] ?? '').trim() : undefined)
        const raw: Record<string, unknown> = {
          name: cell('name') ?? '',
          channel: d.channel,
          consent: { given: d.consentGiven, text: (d.consentText as string).trim() },
          ...(d.contentSourceId ? { contentSourceId: d.contentSourceId } : {}),
          ownerId,
        }
        for (const f of ['phone', 'email', 'instagram', 'companyName', 'jobTitle', 'city'] as const) { const v = cell(f); if (v) raw[f] = v }
        const tags = cell('tags')
        if (tags) raw.tags = tags.split(/[,;|]/).map((t) => t.trim()).filter(Boolean)
        try {
          return { row: i + 2, data: parseContact(raw, false), errors: [] as string[] }
        } catch (e) {
          return { row: i + 2, data: undefined, errors: [e instanceof CrmError ? e.message : 'Linha inválida.'] }
        }
      })
      const found = await existingDuplicates(ctx, parsed.flatMap((p) => (p.data ? [p.data] : [])))
      const inFile = withinFileDuplicates(parsed.map((p) => ({ data: p.data, ref: p.row })))
      const results: ImportRowResult[] = parsed.map((p, i) => {
        const dbDup = p.data ? firstDbDup(found, p.data) : undefined
        const fileDup = inFile.get(i)
        return {
          row: p.row,
          ok: p.errors.length === 0,
          status: p.errors.length ? 'invalid' : dbDup || fileDup !== undefined ? 'duplicate' : 'valid',
          errors: p.errors,
          ...(dbDup ? { duplicateOf: { contactId: dbDup } } : fileDup !== undefined ? { duplicateOf: { row: fileDup } } : {}),
          ...(p.data ? { data: p.data as ContactInput } : {}),
        }
      })
      return {
        columns,
        rows: results,
        validCount: results.filter((r) => r.ok && !r.duplicateOf).length,
        invalidCount: results.filter((r) => !r.ok).length,
        duplicateCount: results.filter((r) => r.ok && r.duplicateOf).length,
      }
    },

    /** Grava as linhas (validadas de novo). Duplicados: pulados (skipDuplicates) ou listados como erro. Tudo auditado. */
    async commit(body: unknown): Promise<ImportCommitResponse> {
      assertRole(actor, 'admin', 'gestor')
      const b = obj(body)
      if (!Array.isArray(b.rows) || b.rows.length === 0) throw new CrmError(400, 'rows é obrigatório (lista de contatos).')
      if (b.rows.length > MAX_IMPORT_ROWS) throw new CrmError(400, `Máximo de ${MAX_IMPORT_ROWS} linhas por importação.`)
      if (typeof b.skipDuplicates !== 'boolean') throw new CrmError(400, 'skipDuplicates deve ser verdadeiro ou falso.')
      const errors: ImportCommitResponse['errors'] = []
      const valid: Array<{ index: number; data: ParsedContact }> = []
      for (const [index, raw] of (b.rows as unknown[]).entries()) {
        try {
          const data = parseContact(raw, false)
          data.ownerId = actor.role === 'atendente' ? actor.uid : data.ownerId ?? NO_OWNER
          if (data.ownerId && !(await members.isMember(data.ownerId))) throw new CrmError(400, 'Responsável não é membro desta empresa.')
          if (data.contentSourceId && !(await sourceExists(data.contentSourceId))) throw new CrmError(400, 'Origem de conteúdo inexistente nesta empresa.')
          valid.push({ index, data })
        } catch (e) {
          errors.push({ index, error: e instanceof CrmError ? e.message : 'Linha inválida.' })
        }
      }
      const found = await existingDuplicates(ctx, valid.map((v) => v.data))
      const inFile = withinFileDuplicates(valid.map((v) => ({ data: v.data, ref: v.index })))
      const w = repo.writer()
      const now = ctx.now().toISOString()
      let created = 0, skipped = 0
      valid.forEach((v, i) => {
        const dup = firstDbDup(found, v.data) !== undefined || inFile.has(i)
        if (dup) {
          if (b.skipDuplicates) skipped++
          else errors.push({ index: v.index, error: 'Contato duplicado (telefone, e-mail ou Instagram já existe).' })
          return
        }
        w.create('crm_contacts', {
          tags: [], contentSourceId: '', phone: '', email: '', instagram: '',
          ...v.data,
          searchName: normalizeText(v.data.name ?? ''),
          consent: { ...v.data.consent, at: now, recordedBy: actor.uid },
        })
        created++
      })
      w.log('crm_imports', `import-${Date.parse(now).toString(36)}`, 'create', null, { created, skipped, errors: errors.length })
      await w.commit()
      errors.sort((a, b2) => a.index - b2.index)
      return { created, skipped, errors }
    },
  }
}
