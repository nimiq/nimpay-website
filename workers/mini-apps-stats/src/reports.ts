import { z } from 'zod'

export const DAY = 86_400_000
export const catalogId = z.string().max(128).regex(/^(?:nimiq|evm|competition\/cycle[1-9]\d*)\/[a-z0-9-]+$/)
const statsId = z.string().regex(/^[a-f0-9]{64}$/)
const source = z.enum(['my_apps', 'catalog_tile', 'hero', 'rail', 'search', 'see_all', 'detail', 'recent', 'starter', 'keep_close'])
const rail = z.enum(['hero', 'trending', 'play_earn', 'collections', 'new', 'starter', 'category'])
const card = { appId: catalogId, railId: rail, position: z.int().min(0).max(4999) }
const base = { day: z.iso.date(), eventId: z.uuidv4() }

export const save = z.strictObject({
  appId: catalogId,
  statsId,
  action: z.enum(['save', 'remove', 'refresh']),
  changedAt: z.int().positive(),
})

export const metric = z.discriminatedUnion('event', [
  z.strictObject({ ...base, event: z.literal('open'), appId: catalogId, statsId, source }),
  z.strictObject({ ...base, event: z.enum(['add', 'remove']), appId: catalogId, source }),
  z.strictObject({ ...base, event: z.enum(['impression', 'tap']), ...card }),
  z.strictObject({ ...base, event: z.literal('catalog_view'), tab: z.enum([
    'discover', 'games', 'social', 'shopping', 'earning', 'productivity', 'marketplaces',
    'on_chain', 'creator', 'lifestyle', 'education', 'health', 'food', 'other',
  ]) }),
  z.strictObject({ ...base, event: z.literal('search'), hasResults: z.boolean() }),
  z.strictObject({ ...base, event: z.literal('try'), appId: catalogId, step: z.enum(['opened', 'shown', 'saved', 'dismissed']) }),
  z.strictObject({ ...base, event: z.literal('first_session_end'), added: z.boolean(), firstAddSource: source.optional() })
    .refine(x => x.added === !!x.firstAddSource),
])

type Metric = z.infer<typeof metric>

export function utcDay(time: number) {
  return new Date(time).toISOString().slice(0, 10)
}

export async function digest(value: string) {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))
  return Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('')
}

export async function recordSave(db: D1Database, scope: string, report: z.infer<typeof save>) {
  const device = await digest(`save:${scope}:${report.statsId}`)
  await db.prepare(`
    INSERT INTO saves (scope, device, changed_at, active) VALUES (?, ?, ?, ?)
    ON CONFLICT(scope, device) DO UPDATE SET changed_at = excluded.changed_at, active = excluded.active
    WHERE excluded.changed_at > saves.changed_at
       OR (excluded.changed_at = saves.changed_at AND excluded.active = 0)
  `).bind(scope, device, report.changedAt, Number(report.action !== 'remove')).run()
}

function segment(report: Metric) {
  switch (report.event) {
    case 'open':
    case 'add':
    case 'remove': return report.source
    case 'tap':
    case 'impression': return report.railId
    case 'catalog_view': return report.tab
    case 'search': return report.hasResults ? 'hit' : 'miss'
    case 'try': return report.step
    case 'first_session_end': return report.firstAddSource ?? 'none'
  }
}

export async function recordMetric(db: D1Database, scope: string | null, report: Metric) {
  const receipt = await digest(report.eventId.toLowerCase())
  const statements = []
  if (report.event === 'open') {
    const visitor = await digest(`open:${report.day}:${scope}:${report.statsId}`)
    statements.push(db.prepare(`
      INSERT INTO opens (day, scope, visitor, total)
      SELECT ?, ?, ?, 1 WHERE NOT EXISTS (SELECT 1 FROM receipts WHERE digest = ?)
      ON CONFLICT(day, scope, visitor) DO UPDATE SET total = total + 1 WHERE total < 5
    `).bind(report.day, scope, visitor, receipt))
  }

  statements.push(
    db.prepare(`
      INSERT INTO metrics (day, metric, segment, scope, position, total)
      SELECT ?, ?, ?, ?, ?, 1 WHERE NOT EXISTS (SELECT 1 FROM receipts WHERE digest = ?)
      ON CONFLICT(day, metric, segment, scope, position) DO UPDATE SET total = total + 1
    `).bind(report.day, report.event, segment(report), scope ?? '', 'position' in report ? report.position : -1, receipt),
    db.prepare('INSERT OR IGNORE INTO receipts (digest, day) VALUES (?, ?)').bind(receipt, report.day),
  )
  await db.batch(statements)
}
