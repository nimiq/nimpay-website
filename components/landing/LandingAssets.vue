<script setup lang="ts">
import { NimiqLogo, UsdtLogo } from '#components'

const { t } = useI18n()

const ASSETS = [
  { key: 'nim', logo: NimiqLogo, items: ['speed', 'potential', 'payments'] },
  { key: 'usdt', logo: UsdtLogo, items: ['stable', 'acceptance', 'support'] },
]
</script>

<template>
  <CatalogShelf :title="t('landing.assets.title')" :subtitle="t('landing.assets.body')">
    <ul class="m-0 grid list-none gap-4 p-0 lg:grid-cols-2 lg:gap-5">
      <li v-for="asset in ASSETS" :key="asset.key" class="flex flex-col gap-4 rounded-[18px] bg-[var(--surface-1)] p-5 shadow-[var(--catalog-card-shadow)] lg:gap-5 lg:p-7">
        <div class="flex items-center gap-3.5">
          <div class="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white outline outline-1 -outline-offset-1 outline-[var(--border-subtle)]">
            <component :is="asset.logo" class="h-9 w-9" />
          </div>
          <div class="min-w-0">
            <h3 class="m-0 text-lg font-extrabold leading-tight tracking-[-0.01em] text-[var(--heading-contrast)] lg:text-xl">
              {{ t(`landing.assets.${asset.key}.title`) }}
            </h3>
            <p class="m-0 mt-0.5 text-sm text-tertiary">
              {{ t('landing.assets.bestFor') }}: {{ t(`landing.assets.${asset.key}.bestFor`) }}
            </p>
          </div>
        </div>
        <p class="m-0 max-w-[60ch] text-[15px] leading-relaxed text-secondary lg:text-base">
          {{ t(`landing.assets.${asset.key}.body`) }}
        </p>
        <ul class="m-0 flex list-none flex-col p-0">
          <li v-for="item in asset.items" :key="item" class="flex items-center gap-2.5 border-t border-[var(--border-subtle)] py-2.5 text-[15px] font-bold text-[var(--heading-contrast)]">
            <CatalogIcon name="check" class="text-lg text-[var(--catalog-sky)]" />
            {{ t(`landing.assets.${asset.key}.items.${item}`) }}
          </li>
        </ul>
      </li>
    </ul>
  </CatalogShelf>
</template>
