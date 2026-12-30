<script setup lang="ts">
const props = defineProps<{ deeplink: string, fallbackUrl: string }>()

const { t } = useI18n()
const { href, open } = useOpenInPay(() => props.fallbackUrl, () => props.deeplink)
</script>

<template>
  <div class="flex flex-col gap-3">
    <a :href="href" class="btn-primary focus-ring" @click="open">
      {{ t('cta.openInWallet') }}
    </a>
    <StoreButtons />
    <a :href="fallbackUrl" target="_blank" rel="noopener" class="mt-1 inline-flex min-h-11 items-center gap-1.5 self-center rounded text-[15px] font-bold !text-[var(--catalog-sky)] no-underline hover:underline focus-ring">
      {{ t('cta.continueInBrowser') }}
      <CatalogIcon name="external" />
    </a>
  </div>
</template>
