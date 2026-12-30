import type { MiniAppStats } from '~~/utils/miniAppCatalog'
import { z } from 'zod'
import { snapshotLoader } from './snapshot-loader'

const DAY_MS = 86_400_000
const NO_STATS: ReadonlyMap<string, MiniAppStats> = new Map()

const count = z.int().nonnegative().optional()
const snapshotSchema = z.object({
  version: z.literal(1),
  generatedAt: z.iso.datetime(),
  apps: z.array(z.object({ id: z.string(), activeSaves: count, uniqueOpens7d: count, opens7d: count })),
})

const loadSnapshot = snapshotLoader((body) => {
  const { apps, generatedAt } = snapshotSchema.parse(body)
  return {
    stats: new Map(apps.map(({ id, activeSaves = 0, uniqueOpens7d = 0, opens7d = 0 }) => [id, { saves: activeSaves, uniqueOpens: uniqueOpens7d, opens: opens7d }])),
    expiresAt: Date.parse(generatedAt) + 2 * DAY_MS,
  }
}, 3000)

export async function loadMiniAppStats(url: string): Promise<ReadonlyMap<string, MiniAppStats>> {
  const snapshot = await loadSnapshot(url)
  return snapshot && snapshot.expiresAt > Date.now() ? snapshot.stats : NO_STATS
}
