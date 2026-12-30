<script setup lang="ts">
import type { CatalogApp, CatalogSort, MiniAppGroup } from '~/utils/miniAppCatalog'
import type { MiniAppCategory, MiniAppType } from '~/utils/miniApps'
import { categoryCounts, sortApps } from '~/utils/miniAppCatalog'
import { MINI_APP_TYPES } from '~/utils/miniApps'
import { labelForType } from '~/utils/miniAppType'

const props = defineProps<{ apps: CatalogApp[], group: MiniAppGroup | null }>()
const category = defineModel<MiniAppCategory | null>('category', { required: true })
const type = defineModel<MiniAppType | null>('type', { required: true })
const sort = defineModel<CatalogSort | null>('sort', { required: true })

const { t } = useI18n()
const showFilter = shallowRef(false)
watch(type, (value) => {
  if (value)
    showFilter.value = true
}, { immediate: true })

const ofType = computed(() => props.apps.filter(app => !type.value || app.type === type.value))
const categories = computed(() => {
  const counts = categoryCounts(ofType.value)
  const selected = category.value
  if (selected && !counts.some(entry => entry.category === selected))
    counts.push({ category: selected, count: 0 })
  return [
    { value: null, label: t('catalog.all'), count: ofType.value.length },
    ...counts.map(({ category, count }) => ({ value: category, label: t(`categories.${category}`), count })),
  ]
})
const types = computed(() => [
  { value: null, label: t('catalog.all') },
  ...MINI_APP_TYPES.map(value => ({ value, label: labelForType(value) })),
])
const matching = computed(() => ofType.value.filter(app => !category.value || app.category === category.value))
const sorted = computed(() => sortApps(matching.value, sort.value ?? 'featured'))
const title = computed(() => {
  if (!props.group)
    return t('catalog.allApps')
  return props.group === 'other' ? t('catalog.allOther') : t('catalog.allIn', { group: t(`catalog.groups.${props.group}`) })
})
</script>

<template>
  <section class="flex flex-col gap-4" :aria-label="title">
    <h2 class="m-0 text-xl font-extrabold tracking-[-0.01em] text-[var(--heading-contrast)] lg:text-[28px]">
      {{ title }} <small class="ml-1 text-sm font-semibold text-tertiary lg:text-lg">{{ apps.length }}</small>
    </h2>
    <CatalogChoices v-model="category" look="chips" :options="categories" :label="t('detail.category')" />
    <div class="flex flex-wrap items-center justify-between gap-2">
      <p role="status" class="m-0 text-sm font-bold text-tertiary">
        {{ t('catalog.appCount', { count: matching.length }, matching.length) }}
      </p>
      <div class="flex min-w-0 items-center gap-2">
        <CatalogSortSelect v-model="sort" :apps="apps" default-sort="featured" />
        <button
          type="button" :aria-expanded="showFilter"
          class="inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full border-none bg-[var(--surface-3)] px-4 text-sm font-bold text-[var(--heading-contrast)] transition-colors duration-200 hover:bg-[var(--border-default)] focus-ring"
          @click="showFilter = !showFilter || type !== null"
        >
          <CatalogIcon name="filter" class="text-base" />{{ t('catalog.filter') }}
        </button>
      </div>
    </div>
    <CatalogChoices v-if="showFilter" v-model="type" look="switch" :options="types" :label="t('filter.typeLabel')" class="sm:max-w-sm" />
    <MiniAppRows :apps="sorted" />
  </section>
</template>
