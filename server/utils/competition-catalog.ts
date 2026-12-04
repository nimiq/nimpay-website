import type { CompetitionCatalog } from '~~/utils/competitionCatalog'
import { competitionCatalogSchema } from '~~/utils/competitionCatalog'

const CACHE_TTL_MS = 300_000
let cache: CompetitionCatalog | null = null
let refreshAfter = 0
let pending: Promise<CompetitionCatalog | null> | undefined

export function loadCompetitionCatalog(url: string) {
  if (pending)
    return pending
  if (Date.now() < refreshAfter)
    return Promise.resolve(cache)

  pending = (async () => {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(6000) })
      if (response.ok)
        cache = competitionCatalogSchema.parse(await response.json())
    }
    catch {
      // Keep the most recent valid snapshot if the refresh fails.
    }
    finally {
      pending = undefined
      refreshAfter = Date.now() + CACHE_TTL_MS
    }
    return cache
  })()
  return pending
}
