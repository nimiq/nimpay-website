<script setup lang="ts">
import type { CatalogApp } from '~/utils/miniAppCatalog'

defineProps<{ apps: CatalogApp[], ranked?: boolean, highlight?: string }>()
const emit = defineEmits<{ visit: [] }>()
const { t } = useI18n()
</script>

<template>
  <ul v-if="apps.length" class="m-0 grid list-none grid-cols-1 gap-x-10 p-0 md:grid-cols-2 xl:grid-cols-3">
    <li v-for="(app, i) in apps" :key="app.id" class="min-w-0 border-b border-[var(--border-subtle)] py-3">
      <MiniAppRow :app="app" :rank="ranked ? i + 1 : undefined" :highlight="highlight" @click="emit('visit')" />
    </li>
  </ul>
  <p v-else class="m-0 py-10 text-center text-secondary">
    {{ t('catalog.none') }}
  </p>
</template>
