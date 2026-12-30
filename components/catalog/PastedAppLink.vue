<script setup lang="ts">
import type { MiniAppType } from '~/utils/miniApps'

const props = defineProps<{ url: string, name: string, logo: string, type: MiniAppType | null, subtitle: string }>()
const { href, open } = useOpenInPay(() => props.url)
</script>

<template>
  <a :href="href" class="flex items-center gap-3 rounded-2xl bg-[var(--surface-1)] p-3.5 text-inherit no-underline shadow-[var(--catalog-row-shadow)] focus-ring lg:max-w-xl" @click="open">
    <MiniAppSummary :name="name" :logo="logo" :url="url" :type="type" :subtitle="subtitle" large class="flex-1" />
    <CatalogIcon name="next" class="text-xl text-tertiary" />
  </a>
</template>
