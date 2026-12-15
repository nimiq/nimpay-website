import { exportMetrics } from './posthog.ts'
import { prune, publish, snapshot } from './publication.ts'
import { DAY, metric, recordMetric, recordSave, save, utcDay } from './reports.ts'

type Bindings = Env & { POSTHOG_TOKEN?: string, POSTHOG_REGION?: 'us' | 'eu', FREEZE_PUBLICATION?: string }
const MAX_CLOCK_SKEW = 10 * 60_000
const PREFIX = '/v1/mini-apps/'
const cors = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, POST, OPTIONS',
  'access-control-allow-headers': 'Content-Type, If-None-Match',
}

async function ingest(request: Request, env: Bindings, isSave: boolean) {
  const now = Date.now()
  const key = request.headers.get('cf-connecting-ip') ?? 'local'
  if (!(await env.INGEST_LIMIT.limit({ key })).success)
    return 429
  if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json')
    return 415
  const size = request.headers.get('content-length')
  if (!size)
    return 411
  if (Number(size) > 1024)
    return 413
  const result = (isSave ? save : metric).safeParse(await request.json().catch(() => null))
  if (!result.success)
    return 400
  const data = result.data
  if ('changedAt' in data) {
    if (data.changedAt > now + MAX_CLOCK_SKEW || data.changedAt < now - 7 * DAY)
      return 400
  }
  else if (data.day < utcDay(now - 7 * DAY) || data.day > utcDay(now)) {
    return 400
  }

  let scope: string | null = null
  if ('appId' in data) {
    const app = await env.DB.prepare('SELECT scope, active FROM catalog WHERE id = ?')
      .bind(data.appId).first<{ scope: string, active: number }>()
    if (!app || (!app.active && (!('action' in data) || data.action !== 'remove')))
      return 422
    scope = app.scope
    if ('action' in data) {
      await recordSave(env.DB, scope, data)
      return 204
    }
  }
  await recordMetric(env.DB, scope, data)
  return 204
}

export default {
  async fetch(request, env) {
    const { pathname, search } = new URL(request.url)
    const isSave = pathname === `${PREFIX}saves`
    const read = pathname === `${PREFIX}stats.json`
    if (search || (!isSave && !read && pathname !== `${PREFIX}metrics`))
      return new Response(null, { status: 404 })
    if (request.method === 'OPTIONS')
      return new Response(null, { status: 204, headers: cors })
    if (request.method !== (read ? 'GET' : 'POST'))
      return new Response(null, { status: 405, headers: cors })
    try {
      if (read)
        return await snapshot(request, env.DB, caches.default)
      const status = await ingest(request, env, isSave)
      return new Response(null, { status, headers: cors })
    }
    catch {
      return new Response(null, { status: 503, headers: cors })
    }
  },

  async scheduled(controller, env) {
    const now = controller.scheduledTime
    await prune(env.DB, now)
    if (env.FREEZE_PUBLICATION !== 'true')
      await publish(env.DB, now)
    if (env.POSTHOG_TOKEN && (env.POSTHOG_REGION === 'us' || env.POSTHOG_REGION === 'eu'))
      await exportMetrics(env.DB, now, env.POSTHOG_TOKEN, env.POSTHOG_REGION)
  },
} satisfies ExportedHandler<Bindings>
