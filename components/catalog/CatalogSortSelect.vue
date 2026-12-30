<script setup lang="ts">
import type { CatalogApp, CatalogSort } from '~/utils/miniAppCatalog'
import { availableSorts } from '~/utils/miniAppCatalog'

const props = defineProps<{ apps: CatalogApp[], defaultSort: CatalogSort }>()
const sort = defineModel<CatalogSort | null>({ required: true })

const { t } = useI18n()
const options = computed(() => availableSorts(props.apps, props.defaultSort))
const active = computed({
  get: () => sort.value ?? props.defaultSort,
  set: (value) => { sort.value = value === props.defaultSort ? null : value },
})
</script>

<template>
  <label class="relative inline-flex h-11 min-w-0 items-center rounded-full bg-[var(--surface-3)] text-sm font-bold text-[var(--heading-contrast)] transition-colors duration-200 hover:bg-[var(--border-default)] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--colors-orange-1100)]">
    <CatalogIcon name="sort" class="pointer-events-none absolute left-3.5 text-base" />
    <select v-model="active" :aria-label="t('catalog.sort')" class="h-full min-w-0 cursor-pointer truncate appearance-none border-none bg-transparent pl-9 pr-9 text-sm font-bold text-inherit outline-none">
      <option v-for="option in options" :key="option" :value="option" class="bg-[var(--dropdown-bg)] text-[var(--text-primary)]">
        {{ t(`catalog.sorts.${option}`) }}
      </option>
    </select>
    <CatalogIcon name="down" class="pointer-events-none absolute right-3 text-base" />
  </label>
</template>
