<script setup lang="ts">
import type { CatalogApp } from '~/utils/miniAppCatalog'

defineProps<{ app: CatalogApp }>()
const localePath = useLocalePath()
const { select, vtStyle } = useMiniAppViewTransition()
</script>

<template>
  <article class="wide" :style="app.art !== app.logo && vtStyle(app.id, 'wide', 'art')">
    <CatalogArt :app="app" look="bleed" class="art" />
    <NuxtLink :to="localePath(`/miniapps/${app.id}`)" class="title focus-ring" @click="select(app.id, 'wide')">
      <MiniAppLogo :logo="app.logo" :url="app.url" :name="app.name" class="h-10 w-10 rounded-[10px] bg-white" :style="vtStyle(app.id, 'wide', 'logo')" />
      <span class="min-w-0">
        <strong class="block truncate font-bold text-white" :style="vtStyle(app.id, 'wide', 'name')">{{ app.name }}</strong>
        <span class="block truncate text-[13px] text-white/75">{{ app.tagline }}</span>
      </span>
    </NuxtLink>
    <OpenAppLink :app="app" variant="light" class="relative z-2" />
  </article>
</template>

<style scoped>
.wide {
  position: relative;
  display: flex;
  align-items: flex-end;
  gap: 10px;
  width: 290px;
  height: 172px;
  padding: 14px;
  overflow: hidden;
  border-radius: 18px;
  background: var(--catalog-navy);
}

.art[data-logo] {
  padding: 20px 20px 64px;
}

.wide::after {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgb(31 35 72 / 0) 35%, rgb(31 35 72 / 0.94) 100%);
  content: '';
  pointer-events: none;
}

.title {
  position: relative;
  z-index: 1;
  display: flex;
  flex: 1;
  align-items: center;
  gap: 10px;
  min-width: 0;
  color: #ffffff;
  text-decoration: none;
}

.title::before {
  position: absolute;
  inset: -200px -140px -14px -14px;
  content: '';
}

.title:focus-visible {
  border-radius: 10px;
}

.wide:hover .art {
  transform: scale(1.04);
}

@media (min-width: 1024px) {
  .wide {
    width: 386px;
    height: 226px;
    padding: 18px;
  }
}
</style>
