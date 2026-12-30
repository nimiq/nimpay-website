<script setup lang="ts">
import type { MiniAppListing } from '~/utils/miniAppCatalog'
import { hostOf } from '~~/utils/deeplink'
import { labelForType } from '~/utils/miniAppType'

const props = defineProps<{ listing: MiniAppListing }>()
const { t } = useI18n()

const rows = computed(() => {
  const { app, developer, team, xAccount, source, demo, awards, isLaunchable } = props.listing
  return [
    { label: t('catalog.developer'), value: developer },
    { label: t('catalog.team'), value: team },
    { label: 'X', value: xAccount && `@${xAccount}`, href: `https://x.com/${xAccount}` },
    { label: t('detail.url'), value: isLaunchable && hostOf(app.url), href: app.url },
    { label: t('detail.network'), value: app.type && labelForType(app.type) },
    { label: t('detail.category'), value: app.category && t(`categories.${app.category}`) },
    { label: t('detail.source'), value: source?.replace(/^https?:\/\//, ''), href: source ?? undefined },
    { label: t('competition.demo'), value: demo && hostOf(demo), href: demo ?? undefined },
    ...awards.map(({ title, cycle, announcement }) => ({ label: t('competition.cycle', { number: cycle }), value: title, href: announcement })),
  ].filter(row => row.value)
})
</script>

<template>
  <section>
    <h2 class="m-0 mb-2 text-xl font-extrabold tracking-[-0.01em] text-[var(--heading-contrast)]">
      {{ t('catalog.information') }}
    </h2>
    <dl class="m-0">
      <div v-for="row in rows" :key="row.label" class="flex items-baseline justify-between gap-6 border-b border-[var(--border-subtle)] py-3 last:border-b-0">
        <dt class="shrink-0 text-[15px] text-tertiary">
          {{ row.label }}
        </dt>
        <dd class="m-0 min-w-0 truncate text-[15px] font-bold text-[var(--heading-contrast)]">
          <a v-if="row.href" :href="row.href" target="_blank" rel="noopener" class="rounded !text-[var(--catalog-sky)] no-underline hover:underline focus-ring">{{ row.value }}</a>
          <template v-else>
            {{ row.value }}
          </template>
        </dd>
      </div>
    </dl>
  </section>
</template>
