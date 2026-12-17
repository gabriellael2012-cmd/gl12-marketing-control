import type { ImportPreviewRequest } from '@gl12/crm-contract'
import { normalizeText } from './format'

export type MappableField = keyof ImportPreviewRequest['mapping']

export const MAPPABLE_FIELDS: Array<{ key: MappableField; label: string; hints: string[] }> = [
  { key: 'name', label: 'Nome', hints: ['nome', 'name', 'nome completo', 'cliente', 'contato'] },
  { key: 'phone', label: 'Telefone / WhatsApp', hints: ['telefone', 'celular', 'whatsapp', 'whats', 'fone', 'phone', 'tel'] },
  { key: 'email', label: 'E-mail', hints: ['email', 'e-mail', 'mail'] },
  { key: 'instagram', label: 'Instagram', hints: ['instagram', 'insta', 'ig', '@'] },
  { key: 'companyName', label: 'Empresa', hints: ['empresa', 'company', 'organizacao', 'negocio'] },
  { key: 'jobTitle', label: 'Cargo', hints: ['cargo', 'funcao', 'job', 'titulo'] },
  { key: 'city', label: 'Cidade', hints: ['cidade', 'city', 'municipio'] },
  { key: 'tags', label: 'Etiquetas', hints: ['etiquetas', 'etiqueta', 'tags', 'tag'] },
]

/** Lê só o cabeçalho (primeira linha) do CSV para montar o mapeamento. O servidor faz a leitura completa. */
export function readCsvHeader(text: string): { columns: string[]; delimiter: ',' | ';' } {
  const src = text.replace(/^\uFEFF/, '')
  // primeira linha lógica (respeitando aspas)
  let line = ''
  let inQ = false
  for (let i = 0; i < src.length; i++) {
    const ch = src[i]!
    if (ch === '"') inQ = !inQ
    if (!inQ && (ch === '\n' || ch === '\r')) break
    line += ch
  }
  const count = (d: string) => {
    let n = 0
    let q = false
    for (const ch of line) {
      if (ch === '"') q = !q
      else if (!q && ch === d) n++
    }
    return n
  }
  const delimiter: ',' | ';' = count(';') > count(',') ? ';' : ','
  const cols: string[] = []
  let cur = ''
  let q = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]!
    if (q) {
      if (ch === '"' && line[i + 1] === '"') {
        cur += '"'
        i++
      } else if (ch === '"') q = false
      else cur += ch
    } else if (ch === '"') q = true
    else if (ch === delimiter) {
      cols.push(cur.trim())
      cur = ''
    } else cur += ch
  }
  cols.push(cur.trim())
  return { columns: cols.filter((c, i) => c !== '' || i < cols.length - 1), delimiter }
}

/** Sugere o mapeamento pelo nome das colunas (a pessoa confere e ajusta). */
export function guessMapping(columns: string[]): ImportPreviewRequest['mapping'] {
  const out: ImportPreviewRequest['mapping'] = {}
  const used = new Set<string>()
  for (const f of MAPPABLE_FIELDS) {
    const col = columns.find((c) => !used.has(c) && f.hints.some((h) => normalizeText(c) === h))
      ?? columns.find((c) => !used.has(c) && f.hints.some((h) => h.length > 2 && normalizeText(c).includes(h)))
    if (col) {
      out[f.key] = col
      used.add(col)
    }
  }
  return out
}

export const MAX_CSV_BYTES = 2 * 1024 * 1024
export const MAX_COMMIT_ROWS = 2000
