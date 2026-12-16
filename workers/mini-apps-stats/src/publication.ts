import { z } from 'zod'
import { catalogId, DAY, digest, utcDay } from './reports.ts'

const CATALOG = 'https://raw.githubusercontent.com/nimiq/awesome/main/src/data/dist/nimiq-mini-app-catalog.json'
const catalog = z.object({
  version: z.literal(1),
  apps: z.array(z.object({
    id: catalogId,
    url: z.string(),
    availability: z.enum(['listed', 'reachable', 'unavailable', 'unconfirmed']),
  })),
})

function rounded(value: number) {
  return value >= 10 ? Math.floor(value / 10) * 10 : undefined
}

export async function publish(db: D1Database, now: number) {
  const response = await fetch(CATALOG, { signal: AbortSignal.timeout(10000) })
  if (!response.ok)
    throw new Error('Catalog refresh failed')
  const { apps } = catalog.parse(await response.json())
  const ids = apps.filter(app => ['listed', 'reachable'].includes(app.availability)
    && URL.canParse(app.url) && new URL(app.url).protocol === 'https:').map(app => app.id)
  if (!ids.length || new Set(ids).size !== ids.length)
    throw new Error('Invalid catalog IDs')

  const start = await db.prepare('SELECT started_at FROM publication').first<number>('started_at') ?? now
  const ready = utcDay(now - 7 * DAY) > utcDay(start)
  const today = utcDay(now)
  const rows = await db.prepare(`
    WITH eligible AS (
      SELECT value AS id, coalesce(c.scope, value) AS scope
      FROM json_each(?) LEFT JOIN catalog c ON c.id = value
    ), hearts AS (
      SELECT scope, count(*) AS saves FROM saves WHERE active = 1 AND changed_at > ? GROUP BY scope
    ), week AS (
      SELECT scope, count(*) AS visitors, sum(total) AS launches
      FROM opens WHERE day >= ? AND day < ? GROUP BY scope
    )
    SELECT e.id, e.scope, saves, visitors, launches FROM eligible e
    LEFT JOIN hearts USING (scope) LEFT JOIN week USING (scope) ORDER BY e.id
  `).bind(JSON.stringify(ids), now - 30 * DAY, utcDay(now - 7 * DAY), today)
    .all<{ id: string, scope: string, saves: number | null, visitors: number | null, launches: number | null }>()

  const body = JSON.stringify({
    version: 1,
    generatedAt: new Date(now).toISOString(),
    throughDay: utcDay(now - DAY),
    apps: rows.results.map(({ id, scope, saves, visitors, launches }) => ({
      id,
      scope,
      activeSaves: ready ? rounded(saves ?? 0) : undefined,
      uniqueOpens7d: ready ? rounded(visitors ?? 0) : undefined,
      opens7d: ready && (visitors ?? 0) >= 10 ? rounded(launches ?? 0) : undefined,
    })),
  })
  const etag = `"${await digest(body)}"`
  await db.batch([
    db.prepare('UPDATE catalog SET active = 0 WHERE active = 1'),
    db.prepare(`
      INSERT INTO catalog (id, scope, active)
      SELECT value, value, 1 FROM json_each(?) WHERE true
      ON CONFLICT(id) DO UPDATE SET active = 1
    `).bind(JSON.stringify(ids)),
    db.prepare(`
      INSERT INTO publication VALUES (1, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET generated_at = excluded.generated_at, body = excluded.body, etag = excluded.etag
    `).bind(start, now, body, etag),
  ])
}

export async function prune(db: D1Database, now: number) {
  await db.batch([
    db.prepare('DELETE FROM saves WHERE changed_at <= ?').bind(now - 30 * DAY),
    db.prepare('DELETE FROM opens WHERE day < ?').bind(utcDay(now - 7 * DAY)),
    db.prepare('DELETE FROM receipts WHERE day < ?').bind(utcDay(now - 7 * DAY)),
    db.prepare('DELETE FROM metrics WHERE day < ?').bind(utcDay(now - 89 * DAY)),
    db.prepare('DELETE FROM exports WHERE day < ?').bind(utcDay(now - 89 * DAY)),
  ])
}

export async function snapshot(request: Request, db: D1Database, cache: Cache) {
  const key = new Request(request.url)
  const cached = await cache.match(key).catch(() => undefined)
  const now = Date.now()
  let expires = Number(cached?.headers.get('x-snapshot-expires'))
  let etag = cached?.headers.get('etag')
  let body: BodyInit | null
  if (cached && etag && expires > now) {
    body = cached.body
  }
  else {
    const row = await db.prepare('SELECT body, etag, generated_at FROM publication')
      .first<{ body: string, etag: string, generated_at: number }>()
    if (!row || row.generated_at <= now - 2 * DAY)
      return new Response(null, { status: 503, headers: { 'access-control-allow-origin': '*' } })
    body = row.body
    etag = row.etag
    expires = Math.min(now + 3_600_000, row.generated_at + 2 * DAY)
    const entry = new Response(body, {
      headers: {
        'etag': etag,
        'x-snapshot-expires': String(expires),
        'cache-control': 'public, max-age=3600',
      },
    })
    await cache.put(key, entry).catch(() => undefined)
  }

  const headers = {
    'content-type': 'application/json',
    'cache-control': `public, max-age=${Math.floor((expires - now) / 1000)}`,
    'access-control-allow-origin': '*',
    'access-control-expose-headers': 'ETag',
    'etag': etag,
  }
  const match = request.headers.get('if-none-match')?.replace(/^W\//, '') === etag.replace(/^W\//, '')
  return match ? new Response(null, { status: 304, headers }) : new Response(body, { headers })
}
