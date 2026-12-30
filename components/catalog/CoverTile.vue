<script setup lang="ts">
import type { CatalogApp } from '~/utils/miniAppCatalog'

defineProps<{ app: CatalogApp }>()
const localePath = useLocalePath()
const { select, vtStyle } = useMiniAppViewTransition()
</script>

<template>
  <NuxtLink :to="localePath(`/miniapps/${app.id}`)" class="cover focus-ring" :style="app.art !== app.logo && vtStyle(app.id, 'cover', 'art')" @click="select(app.id, 'cover')">
    <CatalogArt :app="app" look="bleed" class="art" />
    <span class="absolute inset-x-3 bottom-3 z-1 flex items-center gap-2">
      <MiniAppLogo :logo="app.logo" :url="app.url" :name="app.name" class="h-[30px] w-[30px] rounded-lg bg-white" :style="vtStyle(app.id, 'cover', 'logo')" />
      <strong class="truncate text-[15px] font-bold text-white" :style="vtStyle(app.id, 'cover', 'name')">{{ app.name }}</strong>
    </span>
  </NuxtLink>
</template>

<style scoped>
.cover {
  position: relative;
  display: block;
  overflow: hidden;
  border-radius: 18px;
  background: var(--catalog-navy);
  aspect-ratio: 1;
}

.art {
  transform: scale(1.02);
}

.art[data-logo] {
  padding: 18% 18% 28%;
}

.cover::after {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgb(31 35 72 / 0) 45%, rgb(31 35 72 / 0.94) 100%);
  content: '';
}

.cover:hover .art {
  transform: scale(1.07);
}

@media (min-width: 768px) {
  .cover {
    aspect-ratio: 4 / 3;
  }
}
</style>
