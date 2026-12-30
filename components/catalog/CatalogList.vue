<script setup lang="ts">
import type { CatalogApp, CatalogSort, MiniAppGroup } from '~/utils/miniAppCatalog'
import { sortApps } from '~/utils/miniAppCatalog'

const props = defineProps<{ title: string, subtitle?: string, apps: CatalogApp[], ranked?: boolean, filterable?: boolean, defaultSort: CatalogSort, back: ReturnType<typeof catalogLink> }>()
const group = defineModel<MiniAppGroup | null>('group', { required: true })
const sort = defineModel<CatalogSort | null>('sort', { required: true })

const { t } = useI18n()
const { groupOptions } = useMiniAppGroups()
const matching = computed(() => props.apps.filter(app => !props.filterable || !group.value || app.group === group.value))
const isDefaultSort = computed(() => (sort.value ?? props.defaultSort) === props.defaultSort)
const sorted = computed(() => isDefaultSort.value ? matching.value : sortApps(matching.value, sort.value!))
</script>

<template>
  <div class="list clear-of-bars">
    <header class="flex items-center gap-3.5">
      <CatalogNavLink
        :to="back" :aria-label="t('catalog.back')"
        class="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[var(--surface-3)] text-xl !text-[var(--heading-contrast)] transition-colors duration-200 hover:bg-[var(--border-default)] focus-ring"
      >
        <CatalogIcon name="back" />
      </CatalogNavLink>
      <div class="min-w-0">
        <h1 class="m-0 text-[22px] font-extrabold leading-tight tracking-[-0.01em] text-[var(--heading-contrast)] lg:text-[34px]">
          {{ title }}
        </h1>
        <p v-if="subtitle" class="m-0 mt-0.5 text-sm text-tertiary lg:text-base">
          {{ subtitle }}
        </p>
      </div>
    </header>
    <CatalogChoices v-if="filterable" v-model="group" look="chips" :options="groupOptions" :label="t('catalog.browse')" />
    <div class="flex items-center justify-between gap-3">
      <p role="status" class="m-0 text-sm font-semibold text-tertiary">
        {{ t('catalog.appCount', { count: matching.length }, matching.length) }}
      </p>
      <CatalogSortSelect v-model="sort" :apps="apps" :default-sort="defaultSort" />
    </div>
    <MiniAppRows :apps="sorted" :ranked="ranked && isDefaultSort" />
  </div>
</template>

<style scoped>
.list {
  display: flex;
  flex-direction: column;
  gap: 18px;
  min-height: 70svh;
  padding: 24px var(--catalog-gutter) 64px;
}

@media (min-width: 1024px) {
  .list {
    gap: 24px;
    padding-top: 48px;
  }
}
</style>
