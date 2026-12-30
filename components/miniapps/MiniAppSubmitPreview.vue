<script setup lang="ts">
import type { MiniAppType } from '~/utils/miniApps'

const props = defineProps<{
  logo: string
  url: string
  name: string
  type: MiniAppType | null
  description: string
}>()

const { t } = useI18n()
const displayName = computed(() => props.name || t('submit.previewName'))
const displayDescription = computed(() => props.description || t('submit.previewDescription'))
</script>

<template>
  <section class="flex flex-col gap-3">
    <h2 class="m-0 text-xl font-extrabold tracking-[-0.01em] text-[var(--heading-contrast)]">
      {{ t('submit.previewLabel') }}
    </h2>
    <div class="rounded-2xl bg-[var(--surface-1)] p-3.5 shadow-[var(--catalog-row-shadow)]">
      <MiniAppSummary :logo="logo" :url="url" :name="displayName" :type="type" :subtitle="displayDescription" />
    </div>
  </section>
</template>
