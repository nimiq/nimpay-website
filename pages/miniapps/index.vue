<script setup lang="ts">
import type { CatalogState } from '~/composables/useCatalogRoute'
import { isSameCatalogView } from '~/composables/useCatalogRoute'
import { collectionApps, discoverShelves, groupShelves, recentApps, trendingApps } from '~/utils/miniAppCatalog'

definePageMeta({ scrollToTop: (to, from) => !isSameCatalogView(to.query, from.query) })

const { t } = useI18n()
const { data } = await useMiniAppCatalog()
if (!data.value)
  throw createError({ statusCode: 503, statusMessage: 'Mini app directory unavailable', fatal: true })

const catalog = computed(() => data.value!)
const { state, refine } = useCatalogRoute()

function modelFor<K extends keyof CatalogState>(key: K) {
  return computed({ get: () => state.value[key], set: value => refine({ [key]: value }) })
}
const group = modelFor('tab')
const category = modelFor('category')
const type = modelFor('type')
const sort = modelFor('sort')
const query = computed({ get: () => state.value.q ?? '', set: q => refine({ q }) })

const discover = computed(() => discoverShelves(catalog.value))
const shelves = computed(() => state.value.tab && groupShelves(catalog.value, state.value.tab))
const isRefined = computed(() => !!(state.value.category || state.value.type))
const isBrowsing = computed(() => !!state.value.tab || isRefined.value || !!state.value.sort)
const heroPicks = computed(() => isRefined.value ? [] : (shelves.value ?? discover.value).hero)
const title = computed(() => state.value.tab ? t(`catalog.groups.${state.value.tab}`) : t('catalog.title'))

const list = computed(() => {
  const { list, collection, tab } = state.value
  const picked = catalog.value.collections.find(item => item.id === collection)
  if (picked)
    return { title: picked.title, subtitle: picked.description, apps: collectionApps(catalog.value, picked.id), defaultSort: 'featured' as const, back: catalogLink({}) }
  if (list === 'trending') {
    const title = tab ? t('catalog.trendingIn', { group: t(`catalog.groups.${tab}`) }) : t('catalog.trending')
    return { title, apps: trendingApps(shelves.value?.apps ?? catalog.value.apps), ranked: true, defaultSort: 'trending' as const, back: catalogLink({ tab }) }
  }
  if (list === 'new') {
    const { thisWeek, apps } = recentApps(catalog.value)
    return { title: t(thisWeek ? 'catalog.newThisWeek' : 'catalog.recentlyAdded'), apps, filterable: true, defaultSort: 'new' as const, back: catalogLink({}) }
  }
  return null
})

const heroElement = useTemplateRef<HTMLElement>('hero')
const isHeroGone = useBehindHeader(heroElement, 56)
const isPinned = computed(() => !heroPicks.value.length || isHeroGone.value)

const page = useTemplateRef<HTMLElement>('page')
const browse = useTemplateRef('browse')
watch([() => state.value.category, () => state.value.type, () => state.value.sort], async () => {
  const section: HTMLElement | undefined = browse.value?.$el
  const focused = section?.querySelector(':focus')
  const anchor = focused ?? section
  if (!anchor)
    return
  const { top } = anchor.getBoundingClientRect()
  await nextTick()
  if (anchor.isConnected) {
    window.scrollBy(0, anchor.getBoundingClientRect().top - top)
    return
  }
  window.scrollTo(0, 0)
  if (focused)
    page.value?.querySelector<HTMLElement>('[aria-current="page"]')?.focus()
})

useSeoMeta({
  title: () => `${t('home.title')} · Nimiq Pay`,
  description: () => t('home.metaDescription'),
  ogTitle: () => t('home.title'),
  ogDescription: () => clampDescription(t('home.metaDescription')),
})

defineOgImage('SiteCard', {
  title: t('home.title'),
  description: t('home.metaDescription'),
  cta: 'Browse mini apps',
})
</script>

<template>
  <div ref="page" class="mx-[calc(50%-50vw)] -my-8 sm:-my-12">
    <CatalogSearch v-if="state.q !== null" v-model:query="query" v-model:group="group" v-model:category="category" v-model:type="type" :apps="catalog.apps" />
    <CatalogList v-else-if="list" v-bind="list" v-model:group="group" v-model:sort="sort" />
    <template v-else>
      <CatalogBar :title="title" :tab="state.tab" :over-hero="heroPicks.length > 0" :pinned="isPinned" />
      <div v-if="heroPicks.length" ref="hero" class="clear-of-bars" style="--bar-above: 56px">
        <CatalogHero :key="state.tab ?? 'discover'" :picks="heroPicks" :show-group="!state.tab" :paused="isPinned" />
      </div>
      <div class="sheet clear-of-bars" :class="{ 'over-hero': heroPicks.length }" style="--bar-above: 56px">
        <CatalogDiscover v-if="!isBrowsing" :shelves="discover" />
        <template v-else>
          <template v-if="shelves && !isRefined">
            <CatalogShelf
              v-if="shelves.trending.length" :key="`trending/${state.tab}`" rail :title="t('catalog.trendingIn', { group: title })"
              :action="{ label: t('catalog.seeAll'), to: catalogLink({ list: 'trending', tab: state.tab }) }"
            >
              <li v-for="(app, i) in shelves.trending" :key="app.id">
                <RankCard :app="app" :rank="i + 1" />
              </li>
            </CatalogShelf>
            <CatalogShelf v-if="shelves.playAndEarn.length" rail :title="t('catalog.playEarn')">
              <li v-for="app in shelves.playAndEarn" :key="app.id">
                <WideCard :app="app" />
              </li>
            </CatalogShelf>
          </template>
          <CatalogBrowse
            ref="browse" :key="state.tab ?? 'all'" v-model:category="category" v-model:type="type" v-model:sort="sort"
            :apps="shelves?.apps ?? catalog.apps" :group="state.tab"
          />
        </template>
      </div>
    </template>
  </div>
</template>

<style scoped>
.sheet {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  gap: 36px;
  min-height: 60svh;
  padding: 16px var(--catalog-gutter) 40px;
  background: var(--app-bg);
}

.sheet.over-hero {
  margin-top: calc(-1 * var(--catalog-sheet-overlap));
  padding-top: var(--catalog-sheet-overlap);
  border-radius: var(--catalog-sheet-overlap) var(--catalog-sheet-overlap) 0 0;
}

@media (min-width: 1024px) {
  .sheet {
    gap: 72px;
    padding-block: 32px 64px;
  }

  .sheet.over-hero {
    padding-top: 56px;
  }
}
</style>
