import type { MiniApp } from '~~/server/utils/miniapps'

export function useMiniApps() {
  return useAsyncData('miniapps', () => $fetch<MiniApp[]>('/api/miniapps'), {
    default: () => [] as MiniApp[],
  })
}
