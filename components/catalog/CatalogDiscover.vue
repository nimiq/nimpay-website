<script setup lang="ts">
import type { discoverShelves } from '~/utils/miniAppCatalog'

defineProps<{ shelves: Omit<ReturnType<typeof discoverShelves>, 'hero'> }>()

const { t } = useI18n()
const localePath = useLocalePath()
</script>

<template>
  <CatalogShelf v-if="shelves.trending.length" rail :title="t('catalog.trending')" :action="{ label: t('catalog.seeAll'), to: catalogLink({ list: 'trending' }) }">
    <li v-for="(app, i) in shelves.trending" :key="app.id">
      <RankCard :app="app" :rank="i + 1" />
    </li>
  </CatalogShelf>
  <CatalogShelf v-else-if="shelves.picks.length" rail :title="t('catalog.picks')">
    <li v-for="(app, i) in shelves.picks" :key="app.id">
      <RankCard :app="app" :rank="i + 1" />
    </li>
  </CatalogShelf>

  <CatalogShelf
    v-if="shelves.money.length" rail :title="t('catalog.money')" :subtitle="t('catalog.moneySub')"
    :action="{ label: t('catalog.seeGroup', { group: t('catalog.groups.earn') }), to: catalogLink({ tab: 'earn' }) }"
  >
    <li v-for="app in shelves.money" :key="app.id">
      <WideCard :app="app" />
    </li>
  </CatalogShelf>

  <CatalogShelf v-if="shelves.collections.length" :title="t('catalog.collections')" :subtitle="t('catalog.collectionsSub')">
    <ul class="m-0 flex list-none flex-wrap gap-3 p-0 lg:gap-5">
      <li v-for="collection in shelves.collections" :key="collection.id" class="grid flex-[1_1_270px]">
        <CollectionCard :collection="collection" />
      </li>
    </ul>
  </CatalogShelf>

  <CatalogShelf
    v-if="shelves.recent.apps.length" :title="t(shelves.recent.thisWeek ? 'catalog.newThisWeek' : 'catalog.recentlyAdded')"
    :action="{ label: t('catalog.seeAll'), to: catalogLink({ list: 'new' }) }"
  >
    <ul class="recent scrollbar-none">
      <li v-for="app in shelves.recent.apps" :key="app.id" class="min-w-0 border-b border-[var(--border-subtle)] py-3">
        <MiniAppRow :app="app" />
      </li>
    </ul>
  </CatalogShelf>

  <CatalogShelf v-if="shelves.groups.length" :title="t('catalog.browse')">
    <ul class="m-0 grid list-none grid-cols-2 gap-3 p-0 lg:grid-cols-4 lg:gap-5">
      <li v-for="{ group, count, cover } in shelves.groups" :key="group">
        <CatalogNavLink
          :to="catalogLink({ tab: group })"
          class="flex items-center justify-between gap-2 rounded-2xl bg-[var(--surface-1)] py-3 pl-4 pr-3 text-inherit no-underline shadow-[var(--catalog-card-shadow)] transition-[background-color] duration-200 hover:bg-[var(--surface-3)] focus-ring lg:py-4 lg:pl-5 lg:pr-4"
        >
          <span class="min-w-0">
            <strong class="block truncate text-[15px] font-bold text-[var(--heading-contrast)] lg:text-lg">{{ t(`catalog.groups.${group}`) }}</strong>
            <span class="block text-[13px] text-tertiary">{{ t('catalog.appCount', { count }, count) }}</span>
          </span>
          <CatalogArt v-if="cover" :app="cover" class="h-12 w-12 shrink-0 rounded-xl object-cover lg:h-14 lg:w-14" />
        </CatalogNavLink>
      </li>
    </ul>
  </CatalogShelf>

  <footer class="flex flex-col items-center gap-6 py-6 text-center">
    <CatalogNavLink :to="catalogLink({ q: '' })" class="rounded-2xl px-6 py-3 text-inherit no-underline focus-ring">
      <strong class="block text-base text-[var(--heading-contrast)] lg:text-lg">{{ t('catalog.moreTitle') }}</strong>
      <span class="mt-1 block text-sm text-tertiary lg:text-base">{{ t('catalog.moreBody') }}</span>
    </CatalogNavLink>
    <NuxtLink :to="localePath('/miniapps/competition')" class="rounded-full bg-[var(--surface-3)] px-5 py-3 text-sm font-bold !text-[var(--heading-contrast)] no-underline transition-colors duration-200 hover:bg-[var(--border-default)] focus-ring">
      {{ t('competition.title') }}
    </NuxtLink>
  </footer>
</template>

<style scoped>
.recent {
  display: grid;
  grid-auto-columns: 86%;
  grid-auto-flow: column;
  grid-template-rows: repeat(3, auto);
  gap: 0 16px;
  margin: 0 calc(-1 * var(--catalog-gutter));
  padding: 0 var(--catalog-gutter);
  overflow-x: auto;
  scroll-padding-inline: var(--catalog-gutter);
  scroll-snap-type: x mandatory;
  list-style: none;
}

.recent > * {
  scroll-snap-align: start;
}

@media (min-width: 768px) {
  .recent {
    grid-auto-columns: auto;
    grid-auto-flow: row;
    grid-template-rows: none;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    column-gap: 40px;
    margin: 0;
    padding: 0;
    overflow: visible;
  }
}

@media (min-width: 1280px) {
  .recent {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
</style>
