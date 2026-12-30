import type { LocationQuery, LocationQueryRaw } from 'vue-router'
import type { CatalogSort, MiniAppGroup } from '~/utils/miniAppCatalog'
import type { MiniAppCategory, MiniAppType } from '~/utils/miniApps'
import { CATALOG_SORTS, MINI_APP_GROUPS } from '~/utils/miniAppCatalog'
import { MINI_APP_CATEGORIES, MINI_APP_TYPES } from '~/utils/miniApps'

export interface CatalogState {
  tab: MiniAppGroup | null
  list: 'trending' | 'new' | null
  collection: string | null
  category: MiniAppCategory | null
  type: MiniAppType | null
  sort: CatalogSort | null
  q: string | null
}

const LISTS = ['trending', 'new'] as const

function first(value: LocationQuery[string] | undefined) {
  return (Array.isArray(value) ? value[0] : value) ?? null
}

function oneOf<T extends string>(options: readonly T[], value: LocationQuery[string] | undefined): T | null {
  return options.find(option => option === first(value)) ?? null
}

function parseCatalogQuery(query: LocationQuery): CatalogState {
  return {
    tab: oneOf(MINI_APP_GROUPS, query.tab),
    list: oneOf(LISTS, query.list),
    collection: first(query.collection),
    category: oneOf(MINI_APP_CATEGORIES, query.category),
    type: oneOf(MINI_APP_TYPES, query.type),
    sort: oneOf(CATALOG_SORTS, query.sort),
    q: first(query.q ?? (query.search || null)),
  }
}

function toQuery(next: Partial<CatalogState>): LocationQueryRaw {
  return Object.fromEntries(Object.entries(next).filter(([, value]) => value !== null && value !== undefined))
}

export function catalogLink(next: Partial<CatalogState>) {
  return { query: toQuery(next) }
}

export function isSameCatalogView(a: LocationQuery, b: LocationQuery) {
  const viewOf = (query: LocationQuery) => {
    const { tab, list, collection, q } = parseCatalogQuery(query)
    return q === null ? JSON.stringify([tab, list, collection]) : 'search'
  }
  return viewOf(a) === viewOf(b)
}

export function useCatalogRoute() {
  const route = useRoute()
  const router = useRouter()

  // The prerendered HTML has no query, so the first client render must ignore it too.
  const isHydrated = shallowRef(import.meta.client && !useNuxtApp().isHydrating)
  onMounted(() => { isHydrated.value = true })

  const state = computed(() => parseCatalogQuery(isHydrated.value ? route.query : {}))

  function refine(changes: Partial<CatalogState>) {
    const { search: _legacySearch, ...query } = route.query
    const unrelated = Object.fromEntries(Object.entries(query).filter(([key]) => !(key in state.value)))
    return router.replace({ query: { ...unrelated, ...toQuery({ ...state.value, ...changes }) } })
  }

  return { state, refine }
}
