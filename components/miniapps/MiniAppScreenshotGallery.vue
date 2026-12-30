<script setup lang="ts">
defineProps<{ name: string, screenshots: string[] }>()
const { t } = useI18n()
</script>

<template>
  <CatalogShelf rail :title="t('competition.screenshots')">
    <li v-for="(screenshot, index) in screenshots" :key="screenshot">
      <a :href="screenshot" target="_blank" rel="noopener" class="block rounded-2xl focus-ring">
        <img
          :src="screenshot"
          :alt="t('competition.screenshot', { name, number: index + 1 })"
          class="block h-72 min-w-32 max-w-none rounded-2xl bg-[var(--surface-2)] shadow-[var(--catalog-art-shadow)] lg:h-90"
          loading="lazy"
          decoding="async"
        >
      </a>
    </li>
  </CatalogShelf>
</template>
