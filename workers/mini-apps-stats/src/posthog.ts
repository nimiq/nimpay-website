import { DAY, utcDay } from './reports.ts'

interface Summary { metric: string, segment: string, total: number }

export async function exportMetrics(db: D1Database, now: number, token: string, region: 'us' | 'eu') {
  const { results: days } = await db.prepare(`
    SELECT DISTINCT day FROM metrics WHERE day < ?
    AND day NOT IN (SELECT day FROM exports) ORDER BY day LIMIT 5
  `).bind(utcDay(now - 7 * DAY)).all<{ day: string }>()

  for (const { day } of days) {
    const { results } = await db.prepare('SELECT metric, segment, sum(total) AS total FROM metrics WHERE day = ? GROUP BY metric, segment')
      .bind(day).all<Summary>()
    const groups = Map.groupBy(results, row =>
      ['tap', 'impression'].includes(row.metric) ? `rail:${row.segment}` : row.metric)
    const batch = [...groups.values()]
      .filter(group => group.every(row => row.total >= 10))
      .flat()
      .map(({ metric, segment, total }) => ({
        event: 'miniapps_daily',
        timestamp: `${day}T00:00:00Z`,
        properties: { distinct_id: crypto.randomUUID(), $process_person_profile: false, day, metric, segment, count: total },
      }))

    const claim = await db.prepare("INSERT OR IGNORE INTO exports VALUES (?, 'pending')").bind(day).run()
    if (!claim.meta.changes)
      continue
    if (batch.length) {
      const response = await fetch(`https://${region}.i.posthog.com/batch/`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ api_key: token, batch }),
        signal: AbortSignal.timeout(10000),
      })
      if (!response.ok)
        throw new Error(`PostHog export for ${day} needs reconciliation`)
    }
    await db.prepare("UPDATE exports SET status = 'sent' WHERE day = ?").bind(day).run()
  }
}
