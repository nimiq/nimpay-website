<script setup lang="ts">
import type { CatalogApp } from '~/utils/miniAppCatalog'

defineProps<{ apps: CatalogApp[], total: number }>()

const { t } = useI18n()
const localePath = useLocalePath()
</script>

<template>
  <div id="mini-apps" class="scroll-mt-28">
    <CatalogShelf rail :title="t('landing.miniapps.title')" :subtitle="t('landing.miniapps.body')">
      <li v-for="app in apps" :key="app.id">
        <WideCard :app="app" />
      </li>
    </CatalogShelf>
    <NuxtLink :to="localePath('/miniapps')" class="btn-quiet mt-5 lg:mt-7 focus-ring">
      {{ t('landing.miniapps.browseAll', { count: total }) }}
      <CatalogIcon name="next" />
    </NuxtLink>
  </div>
</template>
