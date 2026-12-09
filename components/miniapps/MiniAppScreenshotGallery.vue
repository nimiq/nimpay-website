<script setup lang="ts">
defineProps<{ name: string, screenshots: string[] }>()
const { t } = useI18n()
</script>

<template>
  <ul
    v-if="screenshots.length"
    :aria-label="t('competition.screenshots')"
    class="m-0 flex list-none gap-4 overflow-x-auto p-0 pb-2"
  >
    <li v-for="(screenshot, index) in screenshots" :key="screenshot" class="shrink-0">
      <a :href="screenshot" target="_blank" rel="noopener" class="block rounded-2xl focus-ring">
        <img
          :src="screenshot"
          :alt="t('competition.screenshot', { name, number: index + 1 })"
          class="h-64 w-auto max-w-[75vw] rounded-2xl border border-[var(--border-default)] object-contain sm:h-80"
          loading="lazy"
          decoding="async"
        >
      </a>
    </li>
  </ul>
</template>
