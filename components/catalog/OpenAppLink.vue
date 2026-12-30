<script setup lang="ts">
import type { CatalogApp } from '~/utils/miniAppCatalog'

const props = defineProps<{ app: Pick<CatalogApp, 'name' | 'url' | 'category'>, variant: keyof typeof VARIANTS }>()

const VARIANTS = {
  tint: 'px-4 py-1.5 text-[15px] leading-5 bg-[var(--surface-3)] !text-[var(--catalog-sky)] hover:bg-[var(--border-default)]',
  solid: 'px-5 py-2 text-[15px] leading-5 bg-[var(--catalog-sky-fill)] !text-white hover:bg-[#036aa7]',
  light: 'px-4 py-[7px] text-sm leading-5 bg-white !text-[#03659f] hover:bg-[#e6f3fb]',
  bar: 'h-[42px] px-6 text-[15px] bg-[image:var(--catalog-sky-gradient)] !text-white hover:brightness-92',
  hero: 'h-13 px-8 text-[17px] bg-[image:var(--catalog-sky-gradient)] !text-white hover:brightness-92',
} as const

const { t } = useI18n()
const { href, open } = useOpenInPay(() => props.app.url)
const isGame = computed(() => props.app.category === 'Games')
</script>

<template>
  <a
    :href="href"
    :aria-label="t(isGame ? 'catalog.playNamed' : 'catalog.openNamed', { name: app.name })"
    class="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full font-bold no-underline [transition-property:background-color,filter,scale] duration-200 ease-out active:scale-95 focus-ring"
    :class="VARIANTS[variant]"
    @click="open"
  >
    <svg v-if="isGame && variant === 'hero'" viewBox="0 0 16 16" class="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
      <path d="M3.5 2.7c0-.9 1-1.5 1.8-1l8.3 5.3c.7.4.7 1.5 0 2l-8.3 5.3c-.8.5-1.8-.1-1.8-1V2.7Z" />
    </svg>
    {{ t(isGame ? 'catalog.play' : 'catalog.open') }}
  </a>
</template>
