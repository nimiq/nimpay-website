<script setup lang="ts">
import type { CatalogApp } from '~/utils/miniAppCatalog'

defineProps<{ app: CatalogApp, rank: number }>()
const localePath = useLocalePath()
</script>

<template>
  <NuxtLink :to="localePath(`/miniapps/${app.id}`)" class="rank focus-ring">
    <div class="number" aria-hidden="true">
      {{ rank }}
    </div>
    <CatalogArt :app="app" look="raised" class="cover" />
    <strong class="relative block truncate text-base font-bold text-[var(--heading-contrast)]">{{ app.name }}</strong>
    <span class="relative block truncate text-[13px] text-tertiary">
      <template v-if="app.saves"><CatalogSaves :count="app.saves" /> · </template>{{ app.tagline }}
    </span>
  </NuxtLink>
</template>

<style scoped>
.rank {
  --cover: 128px;

  position: relative;
  display: block;
  width: calc(var(--cover) + 52px);
  padding-left: 52px;
  border-radius: 16px;
  text-decoration: none;
}

.number {
  position: absolute;
  top: calc(var(--cover) * 0.28);
  left: -4px;
  color: var(--app-bg);
  font-size: 148px;
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.04em;
  paint-order: stroke fill;
  -webkit-text-stroke: 4px light-dark(#babbc6, #4c5182);
}

.cover {
  position: relative;
  width: var(--cover);
  height: calc(var(--cover) * 1.375);
}

.cover[data-logo] {
  padding: 24px 16px;
}

@media (min-width: 1024px) {
  .rank {
    --cover: 160px;

    width: calc(var(--cover) + 64px);
    padding-left: 64px;
  }

  .number {
    font-size: 184px;
  }
}
</style>
