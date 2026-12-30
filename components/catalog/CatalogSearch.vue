<script setup lang="ts">
import type { CatalogApp, MiniAppGroup } from '~/utils/miniAppCatalog'
import type { MiniAppCategory, MiniAppType } from '~/utils/miniApps'
import { hostOf, isWithinSite } from '~~/utils/deeplink'
import { matchCategories, parseAppUrl, popularApps, rankByName } from '~/utils/miniAppCatalog'
import { matchesMiniAppFilters } from '~/utils/miniApps'
import { labelForType } from '~/utils/miniAppType'

const props = defineProps<{ apps: CatalogApp[] }>()
const query = defineModel<string>('query', { required: true })
const group = defineModel<MiniAppGroup | null>('group', { required: true })
const category = defineModel<MiniAppCategory | null>('category', { required: true })
const type = defineModel<MiniAppType | null>('type', { required: true })

const DEBOUNCE_MS = 150
const SUGGESTIONS = { 'gift cards': 'giftCards', 'staking': 'staking', 'bills': 'bills', 'swap': 'swap' } as const

const { t } = useI18n()
const { searches, remember, clear } = useRecentSearches()
const { groupLabel, groupOptions } = useMiniAppGroups()

const term = shallowRef(query.value)
let timer: ReturnType<typeof setTimeout> | undefined
watch(term, (value) => {
  clearTimeout(timer)
  timer = setTimeout(() => { query.value = value.trim() }, DEBOUNCE_MS)
})
watch(query, (value) => {
  if (value !== term.value.trim())
    term.value = value
})
onBeforeUnmount(() => clearTimeout(timer))
onBeforeRouteLeave(() => clearTimeout(timer))
onBeforeRouteUpdate((to) => {
  if (to.query.q === undefined)
    clearTimeout(timer)
})

const input = useTemplateRef<HTMLInputElement>('input')
onMounted(() => input.value?.focus({ preventScroll: true }))

const labelFor = (category: MiniAppCategory) => t(`categories.${category}`)

const filters = computed(() => [
  ...category.value ? [{ label: labelFor(category.value), remove: () => { category.value = null } }] : [],
  ...type.value ? [{ label: labelForType(type.value), remove: () => { type.value = null } }] : [],
])
const scoped = computed(() => props.apps.filter(app =>
  matchesMiniAppFilters(app, { search: '', type: type.value ?? 'all', category: category.value ?? 'all' }, labelFor)))

const needle = computed(() => term.value.trim())
const url = computed(() => parseAppUrl(needle.value))
watch([needle, group, category, type], () => window.scrollTo({ top: 0 }))
const host = computed(() => url.value ? hostOf(url.value) : null)
const found = computed(() => {
  if (!needle.value)
    return []
  const matches = scoped.value.filter(app => hostOf(app.url) === host.value
    || matchesMiniAppFilters(app, { search: needle.value, type: 'all', category: 'all' }, labelFor))
  return rankByName(matches, needle.value)
})
const results = computed(() => found.value.filter(app => !group.value || app.group === group.value))
const categories = computed(() => matchCategories(scoped.value, needle.value, labelFor).filter(match => !group.value || match.group === group.value))
const popular = computed(() => popularApps(scoped.value, group.value))
const pasted = computed(() => {
  if (!url.value)
    return null
  const { pathname, search, hash, href } = new URL(url.value)
  if (results.value.some(app => new URL(app.url).href === href))
    return null
  const app = props.apps.find(app => isWithinSite(href, app.url))
  return {
    url: href,
    name: app?.name ?? host.value!,
    logo: app?.logo ?? '',
    type: app?.type ?? null,
    subtitle: app ? `${host.value}${pathname}${search}${hash}` : t('open.unlisted'),
  }
})
const count = computed(() => results.value.length + (pasted.value ? 1 : 0))
</script>

<template>
  <div class="search">
    <h1 class="sr-only">
      {{ t('catalog.search') }}
    </h1>
    <form role="search" class="bar" @submit.prevent="remember(term); input?.blur()">
      <div class="flex items-center gap-4">
        <label class="field">
          <CatalogIcon name="search" class="text-xl text-tertiary" />
          <span class="sr-only">{{ t('filter.searchLabel') }}</span>
          <input
            ref="input" v-model="term" type="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false"
            :placeholder="t('catalog.searchPlaceholder')"
          >
          <button v-if="term" type="button" :aria-label="t('catalog.clear')" class="-mr-2 grid h-9 w-9 cursor-pointer place-items-center rounded-full border-none bg-transparent text-lg text-tertiary focus-ring" @click="term = ''; input?.focus()">
            <CatalogIcon name="close" />
          </button>
        </label>
        <CatalogNavLink :to="catalogLink({ tab: group })" class="rounded py-2 font-semibold !text-[var(--catalog-sky)] no-underline focus-ring">
          {{ t('catalog.cancel') }}
        </CatalogNavLink>
      </div>
      <CatalogChoices v-model="group" look="switch" :options="groupOptions" :label="t('catalog.browse')" class="lg:max-w-xl" />
    </form>

    <ul v-if="filters.length" class="m-0 flex list-none flex-wrap gap-2.5 px-[var(--catalog-gutter)] pb-0 pt-5">
      <li v-for="filter in filters" :key="filter.label">
        <button type="button" class="suggestion focus-ring" :aria-label="t('catalog.removeFilter', { name: filter.label })" @click="filter.remove()">
          {{ filter.label }}<CatalogIcon name="close" class="text-tertiary" />
        </button>
      </li>
    </ul>

    <div v-if="!needle" class="body">
      <section v-if="searches.length">
        <div class="mb-3 flex items-center justify-between">
          <h2 class="label">
            {{ t('catalog.recentSearches') }}
          </h2>
          <button type="button" class="cursor-pointer rounded border-none bg-transparent py-1 text-sm font-bold text-[var(--catalog-sky)] focus-ring" @click="clear">
            {{ t('catalog.clear') }}
          </button>
        </div>
        <div class="flex flex-wrap gap-2.5">
          <button v-for="item in searches" :key="item" type="button" class="suggestion focus-ring" @click="term = item">
            <CatalogIcon name="clock" class="shrink-0 text-tertiary" /><span class="truncate">{{ item }}</span>
          </button>
        </div>
      </section>
      <section v-else>
        <h2 class="label mb-3">
          {{ t('catalog.trySearching') }}
        </h2>
        <div class="flex flex-wrap gap-2.5">
          <button v-for="(key, value) in SUGGESTIONS" :key="key" type="button" class="suggestion focus-ring" @click="term = value">
            {{ t(`catalog.suggestions.${key}`) }}
          </button>
        </div>
      </section>
      <CatalogShelf v-if="popular.length" :title="t('catalog.popular')">
        <ul class="m-0 grid list-none grid-cols-2 gap-3 p-0 md:grid-cols-4 lg:gap-5">
          <li v-for="app in popular" :key="app.id">
            <CoverTile :app="app" />
          </li>
        </ul>
      </CatalogShelf>
    </div>

    <div v-else class="body">
      <p role="status" class="sr-only">
        {{ t('catalog.appCount', { count }, count) }}
      </p>
      <PastedAppLink v-if="pasted" v-bind="pasted" />
      <section v-if="categories.length">
        <h2 class="label mb-1">
          {{ t('catalog.types') }}
        </h2>
        <ul class="m-0 grid list-none gap-x-10 p-0 md:grid-cols-2 xl:grid-cols-3">
          <li v-for="match in categories" :key="`${match.group}/${match.category}`">
            <CatalogNavLink :to="catalogLink({ tab: match.group, category: match.category, type })" class="flex items-center gap-3 rounded-xl py-2.5 text-inherit no-underline focus-ring" @click="remember(term)">
              <div class="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-[var(--catalog-sky-fill)] text-lg text-white">
                <CatalogIcon name="grid" />
              </div>
              <span class="mr-auto min-w-0">
                <strong class="block truncate text-[var(--heading-contrast)]">{{ labelFor(match.category) }}</strong>
                <span class="block text-[13px] text-tertiary">{{ t(`catalog.groups.${match.group}`) }} · {{ t('catalog.appCount', { count: match.count }, match.count) }}</span>
              </span>
              <CatalogIcon name="next" class="text-tertiary" />
            </CatalogNavLink>
          </li>
        </ul>
      </section>
      <section v-if="results[0]" class="lg:max-w-xl">
        <h2 class="mb-3 mt-0 text-lg font-bold text-[var(--heading-contrast)]">
          {{ t('catalog.topResult') }}
        </h2>
        <MiniAppRow :app="results[0]" :highlight="needle" featured @click="remember(term)" />
      </section>
      <section v-if="results.length > 1">
        <h2 class="mb-1 mt-0 text-lg font-bold text-[var(--heading-contrast)]">
          {{ t('catalog.apps') }}
        </h2>
        <MiniAppRows :apps="results.slice(1)" :highlight="needle" @visit="remember(term)" />
      </section>
      <div v-if="!results.length && !categories.length && !pasted" class="grid justify-items-center gap-2 py-14 text-center">
        <div class="mb-3 grid h-17 w-17 place-items-center rounded-[20px] bg-[var(--surface-3)] text-[28px] text-tertiary">
          <CatalogIcon name="search" />
        </div>
        <template v-if="group && found.length">
          <strong class="text-lg text-[var(--heading-contrast)] [overflow-wrap:anywhere]">{{ t('catalog.noneIn', { group: groupLabel(group), query: needle }) }}</strong>
          <p class="m-0 text-secondary">
            {{ t('catalog.elsewhere', { count: found.length }, found.length) }}
          </p>
          <button type="button" class="suggestion mt-3 !text-[var(--catalog-sky)] focus-ring" @click="group = null">
            {{ t('catalog.showAll', { count: found.length }) }}
          </button>
        </template>
        <strong v-else class="text-lg text-[var(--heading-contrast)] [overflow-wrap:anywhere]">{{ t('home.emptyFor', { query: needle }) }}</strong>
      </div>
    </div>
  </div>
</template>

<style scoped>
.search {
  --bar-above: 142px;
  min-height: 80svh;
  padding-bottom: 64px;
}

.bar {
  --bar-above: 0px;
  position: sticky;
  top: var(--site-header-height);
  z-index: 20;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 14px;
  padding: 20px var(--catalog-gutter) 14px;
  background: var(--app-bg);
  box-shadow: 0 1px 0 var(--border-subtle);
}

.field {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 10px;
  min-width: 0;
  height: 48px;
  padding: 0 16px;
  border: 2px solid var(--border-default);
  border-radius: 999px;
  background: var(--surface-1);
  transition: border-color 0.2s ease-out;
  view-transition-name: catalog-search;
}

.field:focus-within {
  border-color: var(--catalog-sky);
}

.field input {
  flex: 1;
  min-width: 0;
  height: 100%;
  padding: 0;
  border: none;
  outline: none;
  background: transparent;
  color: var(--text-primary);
  font: inherit;
  font-size: 16px;
  font-weight: 600;
  appearance: none;
}

.field input::placeholder {
  color: var(--text-tertiary);
  opacity: 1;
}

.field input::-webkit-search-cancel-button {
  display: none;
}

.body {
  display: flex;
  flex-direction: column;
  gap: 28px;
  padding: 24px var(--catalog-gutter) 0;
}

.label {
  margin-top: 0;
  color: var(--text-tertiary);
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.suggestion {
  display: inline-flex;
  max-width: 100%;
  align-items: center;
  gap: 6px;
  padding: 9px 16px;
  border: none;
  border-radius: 999px;
  background: var(--surface-3);
  color: var(--heading-contrast);
  font: inherit;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 0.2s ease-out;
}

.suggestion:hover {
  background: var(--border-default);
}

@media (min-width: 1024px) {
  .body {
    gap: 40px;
    padding-top: 36px;
  }
}

@media (max-height: 480px) {
  .search {
    --bar-above: 0px;
  }

  .bar {
    position: static;
  }
}
</style>
