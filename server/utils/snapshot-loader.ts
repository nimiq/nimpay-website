const CACHE_TTL_MS = 300_000

export function snapshotLoader<T>(parse: (body: unknown) => T, timeoutMs: number) {
  let cache: T | null = null
  let refreshAfter = 0
  let pending: Promise<T | null> | undefined

  async function refresh(url: string) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) })
      if (response.ok)
        cache = parse(await response.json())
    }
    catch {
      // Keep the most recent valid snapshot if the refresh fails.
    }
    finally {
      pending = undefined
      refreshAfter = Date.now() + CACHE_TTL_MS
    }
    return cache
  }

  return (url: string) => {
    if (pending)
      return pending
    if (Date.now() < refreshAfter)
      return Promise.resolve(cache)
    pending = refresh(url)
    return pending
  }
}
