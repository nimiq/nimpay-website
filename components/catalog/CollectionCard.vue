<script setup lang="ts">
import type { CatalogCollection } from '~/utils/miniAppCatalog'

defineProps<{ collection: CatalogCollection & { art: string } }>()
const { t } = useI18n()
</script>

<template>
  <CatalogNavLink :to="catalogLink({ collection: collection.id })" class="collection focus-ring">
    <CatalogArt :app="{ art: collection.art, logo: '', name: collection.title }" look="bleed" class="art" />
    <span class="relative z-1 text-[11px] font-extrabold uppercase tracking-[0.08em] text-white/75">{{ t('catalog.collection') }}</span>
    <strong class="relative z-1 text-xl font-extrabold leading-tight text-white">{{ collection.title }}</strong>
    <span class="relative z-1 text-sm text-white/80">{{ t('catalog.appCount', { count: collection.apps.length }, collection.apps.length) }} · {{ collection.description }}</span>
  </CatalogNavLink>
</template>

<style scoped>
.collection {
  position: relative;
  display: grid;
  align-content: end;
  gap: 4px;
  min-height: 146px;
  padding: 20px;
  overflow: hidden;
  border-radius: 18px;
  background: var(--catalog-navy);
  text-decoration: none;
}

.collection::after {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(0deg, rgb(31 35 72 / 0.85) 0%, rgb(31 35 72 / 0.6) 40%, rgb(31 35 72 / 0) 90%),
    linear-gradient(90deg, rgb(31 35 72 / 0.95) 0%, rgb(31 35 72 / 0.78) 50%, rgb(31 35 72 / 0.15) 100%);
  content: '';
}

.collection:hover .art {
  transform: scale(1.04);
}

@media (min-width: 1024px) {
  .collection {
    min-height: 176px;
  }
}
</style>
