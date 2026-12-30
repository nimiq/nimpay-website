<script setup lang="ts">
const { t } = useI18n()
</script>

<template>
  <p class="relative z-1 m-0 px-[var(--catalog-gutter)] py-3 text-center text-[13px] text-white/75 sm:text-sm">
    {{ t('landing.banner.text') }}
    <a href="https://www.nimiq.com/nimiq-pay/" target="_blank" rel="noopener" class="ml-1 whitespace-nowrap rounded font-bold !text-white no-underline hover:underline focus-ring">
      {{ t('landing.banner.cta') }}
    </a>
  </p>
</template>
