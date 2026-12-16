/* eslint-disable test/no-import-node-test -- The repo runs tests with Node. */
import assert from 'node:assert/strict'
import { Buffer } from 'node:buffer'
import { readFile } from 'node:fs/promises'
import { after, before, beforeEach, test } from 'node:test'
import { getPlatformProxy } from 'wrangler'
import worker from '../src/index.ts'
import { exportMetrics } from '../src/posthog.ts'
import { prune, publish, snapshot } from '../src/publication.ts'
import { DAY, utcDay } from '../src/reports.ts'

const now = Date.now() - 1000
const yesterday = utcDay(now - DAY)
const appId = 'nimiq/swapspace'
const statsId = 'a'.repeat(64)
const url = 'https://stats.nimpay.app/v1/mini-apps/'
const listing = { id: appId, availability: 'listed', url: 'https://example.com' }
const catalog = { version: 1, apps: [listing, { ...listing, id: 'competition/cycle1/bob', availability: 'reachable' }] }
const save = { appId, statsId, changedAt: now, action: 'save' }
const open = { appId, statsId, day: yesterday, event: 'open', source: 'hero' }
const originalFetch = globalThis.fetch
let proxy
let env
let db

before(async () => {
  proxy = await getPlatformProxy({ configPath: './wrangler.jsonc', persist: false })
  db = proxy.env.DB
  env = { DB: db, INGEST_LIMIT: { limit: async () => ({ success: true }) } }
  const sql = await readFile(new URL('../migrations/0001_stats.sql', import.meta.url), 'utf8')
  await db.exec(sql.replaceAll('\n', ' ').replaceAll(';', ';\n').trim())
  globalThis.caches = proxy.caches
})

after(async () => {
  globalThis.fetch = originalFetch
  await proxy?.dispose()
})

beforeEach(async () => {
  globalThis.fetch = async () => Response.json(catalog)
  await db.exec('DELETE FROM catalog;\nDELETE FROM saves;\nDELETE FROM opens;\nDELETE FROM receipts;\nDELETE FROM metrics;\nDELETE FROM exports;\nDELETE FROM publication;')
  await proxy.caches.default.delete(new Request(`${url}stats.json`))
  await publish(db, now - 10 * DAY)
})

async function send(path, data, bindings = env) {
  const body = JSON.stringify(data)
  return worker.fetch(new Request(url + path, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'content-length': String(Buffer.byteLength(body)) },
    body,
  }), bindings)
}

test('heart changes survive retries, reordered refreshes, re-adds and expiry', async () => {
  const remove = { ...save, action: 'remove' }
  for (const data of [save, save, remove, { ...save, action: 'refresh', changedAt: now - 1 }, save])
    assert.equal((await send('saves', data)).status, 204)
  assert.equal(await db.prepare('SELECT sum(active) FROM saves').first('sum(active)'), 0)
  assert.equal((await send('saves', { ...save, changedAt: now + 1 })).status, 204)
  const { results } = await db.prepare('SELECT * FROM saves').all()
  assert.equal(results.length, 1)
  assert.equal(results[0].active, 1)
  assert.notEqual(results[0].device, statsId)
  await prune(db, now + 31 * DAY)
  assert.equal(await db.prepare('SELECT * FROM saves').first(), null)
})

test('small device clock differences preserve save ordering, implausible future changes fail', async () => {
  const ahead = Date.now() + 5 * 60_000
  assert.equal((await send('saves', save)).status, 204)
  assert.equal((await send('saves', { ...save, action: 'remove', changedAt: ahead })).status, 204)
  assert.equal((await send('saves', { ...save, action: 'refresh', changedAt: ahead - 1 })).status, 204)
  assert.equal((await send('saves', { ...save, changedAt: ahead + DAY })).status, 400)
  assert.equal(await db.prepare('SELECT active FROM saves').first('active'), 0)
})

test('only active HTTPS listings accept reports, removals still work after retirement', async () => {
  await send('saves', save)
  globalThis.fetch = async () => Response.json({ version: 1, apps: [{ ...listing, availability: 'unavailable' }, catalog.apps[1]] })
  await publish(db, now)
  assert.equal((await send('saves', save)).status, 422)
  assert.equal((await send('saves', { ...save, action: 'remove' })).status, 204)
  assert.equal((await send('metrics', { ...open, eventId: crypto.randomUUID() })).status, 422)
  assert.equal((await send('saves', { ...save, appId: catalog.apps[1].id })).status, 204)
  assert.equal((await send('saves', { ...save, appId: 'nimiq/missing' })).status, 422)
})

test('rejects unknown dimensions, raw data, invalid days and excessive requests', async () => {
  const search = { event: 'search', eventId: crypto.randomUUID(), day: yesterday, hasResults: false }
  for (const bad of [{ query: 'anything' }, { url: 'https://example.com' }, { day: '2026-02-31' }, { day: utcDay(now - 8 * DAY) }, { day: utcDay(now + DAY) }])
    assert.equal((await send('metrics', { ...search, ...bad })).status, 400)
  assert.equal((await send('metrics', search)).status, 204)
  assert.equal((await send('saves', { ...save, statsId: 'raw' })).status, 400)
  assert.equal((await send('saves', { ...save, changedAt: now - 8 * DAY })).status, 400)
  assert.equal((await send('saves', { ...save, note: 'x'.repeat(1024) })).status, 413)
  assert.equal((await send('saves', save, { ...env, INGEST_LIMIT: { limit: async () => ({ success: false }) } })).status, 429)
  assert.equal(await db.prepare('SELECT * FROM saves').first(), null)
})

test('concurrent retries count once, repeat launches cap at five per scope per day', async () => {
  const data = { ...open, eventId: crypto.randomUUID() }
  const responses = await Promise.all([send('metrics', data), send('metrics', data)])
  assert.deepEqual(responses.map(r => r.status), [204, 204])
  for (let i = 0; i < 6; i++)
    await send('metrics', { ...open, eventId: crypto.randomUUID() })
  assert.equal(await db.prepare('SELECT total FROM metrics').first('total'), 7)
  const row = await db.prepare('SELECT * FROM opens').first()
  assert.equal(row.total, 5)
  assert.notEqual(row.visitor, statsId)
  await send('metrics', { ...open, day: utcDay(now), eventId: crypto.randomUUID() })
  await send('metrics', { ...open, appId: catalog.apps[1].id, eventId: crypto.randomUUID() })
  assert.equal(await db.prepare('SELECT count(DISTINCT visitor) AS n FROM opens').first('n'), 3)
  await prune(db, now + 9 * DAY)
  assert.equal(await db.prepare('SELECT * FROM receipts').first(), null)
  assert.equal(await db.prepare('SELECT * FROM opens').first(), null)
})

test('published totals omit small cohorts, current day and stale data, and serve conditional requests', async () => {
  const endpoint = `${url}stats.json`
  assert.equal((await worker.fetch(new Request(endpoint), env)).status, 503)
  for (let i = 0; i < 12; i++) {
    const id = i.toString(16).repeat(64)
    await send('saves', { ...save, statsId: id })
    for (const day of [yesterday, yesterday, utcDay(now)])
      await send('metrics', { ...open, day, statsId: id, eventId: crypto.randomUUID() })
  }
  await send('saves', { ...save, appId: catalog.apps[1].id })
  await worker.scheduled({ scheduledTime: now }, env)
  const response = await worker.fetch(new Request(endpoint), env)
  assert.equal(response.status, 200)
  const body = await response.json()
  assert.equal(body.throughDay, yesterday)
  assert.deepEqual(body.apps, [
    { id: catalog.apps[1].id, scope: catalog.apps[1].id },
    { id: appId, scope: appId, activeSaves: 10, uniqueOpens7d: 10, opens7d: 20 },
  ])
  const headers = { 'if-none-match': response.headers.get('etag') }
  assert.ok(headers['if-none-match'])
  assert.equal((await worker.fetch(new Request(endpoint, { headers }), env)).status, 304)
  globalThis.fetch = async () => Response.json({ version: 1, apps: [] })
  await assert.rejects(publish(db, now + DAY))
  assert.equal(await db.prepare('SELECT generated_at FROM publication').first('generated_at'), now)
})

test('compressed clients revalidate on D1 reads and cache hits despite edge TTL overrides', async () => {
  await publish(db, now)
  const endpoint = `${url}stats.json`
  const etag = await db.prepare('SELECT etag FROM publication').first('etag')
  const conditional = new Request(endpoint, { headers: { 'if-none-match': `W/${etag}` } })
  let cached
  const cache = {
    async match() { return cached?.clone() },
    async put(_, entry) {
      cached = entry
      cached.headers.set('cache-control', 'public, max-age=14400')
    },
  }
  const cold = await snapshot(conditional, db, cache)
  assert.equal(cold.status, 304)
  await db.exec('DELETE FROM publication;')
  const warm = await snapshot(conditional, db, cache)
  assert.equal(warm.status, 304)
  const response = await snapshot(new Request(endpoint), db, cache)
  assert.equal(response.status, 200)
  for (const result of [warm, response]) {
    assert.equal(result.headers.get('access-control-expose-headers'), 'ETag')
    const ttl = Number(result.headers.get('cache-control').split('max-age=')[1])
    assert.ok(ttl > 0 && ttl <= 3600)
  }
  assert.equal((await response.json()).apps.length, 2)
  cached.headers.set('x-snapshot-expires', String(now - 1))
  assert.equal((await snapshot(conditional, db, cache)).status, 503)
})

test('PostHog receives only finalized coarse counts once and excludes small cohorts', async () => {
  const day = utcDay(now - 8 * DAY)
  await db.prepare(`INSERT INTO metrics (day, metric, segment, total) VALUES (?, 'open', 'hero', 17), (?, 'search', 'hit', 22),
    (?, 'search', 'miss', 2), (?, 'open', 'rail', 16)`).bind(day, day, day, yesterday).run()
  const sent = []
  globalThis.fetch = async (target, options) => {
    assert.equal(target, 'https://eu.i.posthog.com/batch/')
    sent.push(...JSON.parse(options.body).batch)
    return Response.json({ status: 1 })
  }
  await exportMetrics(db, now, 'test', 'eu')
  await exportMetrics(db, now, 'test', 'eu')
  assert.equal(sent.length, 1)
  const { distinct_id: id, ...properties } = sent[0].properties
  assert.match(id, /^[a-f0-9-]{36}$/)
  assert.deepEqual(properties, { $process_person_profile: false, day, metric: 'open', segment: 'hero', count: 17 })
})

test('uncertain exports stay pending without duplicating or blocking publication', async () => {
  await db.prepare("INSERT INTO metrics (day, metric, segment, total) VALUES (?, 'open', 'hero', 15)").bind(utcDay(now - 8 * DAY)).run()
  const bindings = { ...env, POSTHOG_TOKEN: 'test', POSTHOG_REGION: 'us' }
  globalThis.fetch = async target => target.includes('posthog') ? new Response(null, { status: 503 }) : Response.json(catalog)
  await assert.rejects(worker.scheduled({ scheduledTime: now }, bindings), /reconciliation/)
  assert.equal(await db.prepare('SELECT status FROM exports').first('status'), 'pending')
  await worker.scheduled({ scheduledTime: now + DAY }, bindings)
  assert.equal(await db.prepare('SELECT generated_at FROM publication').first('generated_at'), now + DAY)
})

test('card metrics retain position locally but export one coarse total', async () => {
  const day = utcDay(now - 7 * DAY)
  for (let i = 0; i < 10; i++) {
    const data = { day, event: 'impression', appId, eventId: crypto.randomUUID(), position: i % 2, railId: 'trending' }
    assert.equal((await send('metrics', data)).status, 204)
  }
  assert.equal(await db.prepare('SELECT count(*) AS n FROM metrics').first('n'), 2)
  let exported
  globalThis.fetch = async (_, options) => {
    exported = JSON.parse(options.body).batch
    return Response.json({ status: 1 })
  }
  await exportMetrics(db, now, 'test', 'us')
  assert.equal(exported, undefined)
  await exportMetrics(db, now + DAY, 'test', 'us')
  assert.equal(exported.length, 1)
  assert.deepEqual(exported[0].properties, {
    distinct_id: exported[0].properties.distinct_id,
    $process_person_profile: false,
    day,
    metric: 'impression',
    segment: 'trending',
    count: 10,
  })
})

test('warm-up hides counts, freeze keeps last good snapshot and cache failures fall back to D1', async () => {
  await db.prepare('UPDATE publication SET started_at = ?').bind(now - DAY).run()
  for (let i = 0; i < 10; i++)
    await send('saves', { ...save, statsId: String(i).repeat(64) })
  await publish(db, now)
  await worker.scheduled({ scheduledTime: now + 8 * DAY }, { ...env, FREEZE_PUBLICATION: 'true' })
  const fail = async () => { throw new Error('cache offline') }
  globalThis.caches = { default: { match: fail, put: fail } }
  try {
    const response = await worker.fetch(new Request(`${url  }stats.json`), env)
    const result = await response.json()
    assert.equal(result.generatedAt, new Date(now).toISOString())
    assert.equal(result.apps.find(app => app.id === appId).activeSaves, undefined)
  }
  finally {
    globalThis.caches = proxy.caches
  }
})

test('reviewed catalog promotion preserves a single heart and accepts removal from the old ID', async () => {
  const previous = catalog.apps[1].id
  await send('saves', { ...save, appId: previous })
  const promoted = 'nimiq/new'
  await db.prepare('INSERT INTO catalog VALUES (?, ?, 0)').bind(promoted, previous).run()
  globalThis.fetch = async () => Response.json({ version: 1, apps: [{ ...listing, id: promoted }] })
  await publish(db, now)
  assert.equal((await send('saves', { ...save, appId: promoted, changedAt: now + 1 })).status, 204)
  assert.equal(await db.prepare('SELECT count(*) AS n FROM saves').first('n'), 1)
  await send('saves', { ...save, appId: previous, action: 'remove', changedAt: now + 2 })
  assert.equal(await db.prepare('SELECT active FROM saves').first('active'), 0)
})
