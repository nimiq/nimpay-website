<script setup lang="ts">
const props = defineProps<{ count: number }>()
const { t, locale } = useI18n()
const label = computed(() => new Intl.NumberFormat(locale.value, { notation: 'compact', maximumFractionDigits: 1 }).format(props.count))
</script>

<template>
  <span class="inline-flex items-center gap-1 tabular-nums" :aria-label="t('catalog.keeps', { count: label }, count)" role="img">
    <HeartIcon />
    {{ label }}
  </span>
</template>
