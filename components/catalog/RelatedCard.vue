<script setup lang="ts">
import type { CatalogApp } from '~/utils/miniAppCatalog'

defineProps<{ app: CatalogApp }>()
const localePath = useLocalePath()
const { select, vtStyle } = useMiniAppViewTransition()
const kindOf = useMiniAppKind()
</script>

<template>
  <NuxtLink :to="localePath(`/miniapps/${app.id}`)" class="related focus-ring" @click="select(app.id, 'related')">
    <CatalogArt :app="app" look="raised" class="art" :style="app.art !== app.logo && vtStyle(app.id, 'related', 'art')" />
    <span class="flex items-center gap-2">
      <MiniAppLogo :logo="app.logo" :url="app.url" :name="app.name" class="h-[22px] w-[22px] rounded-md bg-white" :style="vtStyle(app.id, 'related', 'logo')" />
      <strong class="truncate font-bold text-[var(--heading-contrast)]" :style="vtStyle(app.id, 'related', 'name')">{{ app.name }}</strong>
    </span>
    <span class="mt-0.5 block truncate text-[13px] text-tertiary">{{ kindOf(app) }}</span>
  </NuxtLink>
</template>

<style scoped>
.related {
  display: block;
  width: 220px;
  border-radius: 16px;
  color: inherit;
  text-decoration: none;
}

.art {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
}

.art[data-logo] {
  padding: 20px;
}

@media (min-width: 1024px) {
  .related {
    width: 288px;
  }
}
</style>
