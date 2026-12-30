import type { MiniAppCatalog, MiniAppListing } from '~/utils/miniAppCatalog'

const MAX_AGE_MS = 300_000

function useCatalogData<T extends { generatedAt: number, partial: boolean }>(key: string, query?: { id: string }) {
  const { data: current } = useNuxtData<T>(key)

  const request = useAsyncData(key, async () => {
    const next = await $fetch<T>('/api/miniapps/catalog', { query }).catch((error: unknown) => {
      if (current.value)
        return current.value
      throw error
    })
    return next.partial && current.value ? current.value : next
  }, {
    // Nuxt drops refreshed data on unmount by default, so going back would show the prerendered data again.
    getCachedData: (key, nuxtApp, { cause }) =>
      cause === 'initial' || nuxtApp.isHydrating ? nuxtApp.payload.data[key] ?? nuxtApp.static.data[key] : undefined,
  })

  // Prerendered pages carry data as old as the last deploy, and Nuxt answers a refresh from that payload until hydration ends.
  onMounted(() => onNuxtReady(() => {
    const loaded = current.value
    if (!loaded || loaded.partial || Date.now() - loaded.generatedAt > MAX_AGE_MS)
      request.refresh()
  }))
  return request
}

export function useMiniAppCatalog() {
  return useCatalogData<MiniAppCatalog>('miniapp-catalog')
}

export function useMiniAppListing(id: string) {
  return useCatalogData<MiniAppListing>(`miniapp-listing:${id}`, { id })
}
