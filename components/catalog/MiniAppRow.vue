<script setup lang="ts">
import type { CatalogApp } from '~/utils/miniAppCatalog'

const props = defineProps<{ app: CatalogApp, rank?: number, highlight?: string, featured?: boolean }>()
const localePath = useLocalePath()
const { select, vtStyle } = useMiniAppViewTransition()
const kindOf = useMiniAppKind()
const subtitle = computed(() => props.featured ? kindOf(props.app) : props.app.tagline)
</script>

<template>
  <article class="flex items-center gap-3" :class="{ 'rounded-2xl bg-[var(--surface-1)] p-3.5 shadow-[var(--catalog-row-shadow)]': featured }">
    <span v-if="rank" class="w-6 shrink-0 text-center font-extrabold tabular-nums" :class="rank <= 3 ? 'text-[var(--catalog-sky)]' : 'text-tertiary'">{{ rank }}</span>
    <NuxtLink :to="localePath(`/miniapps/${app.id}`)" class="min-w-0 flex-1 rounded-2xl text-inherit no-underline focus-ring" @click="select(app.id, 'row')">
      <MiniAppSummary
        :name="app.name" :logo="app.logo" :url="app.url" :type="app.type" :subtitle="subtitle"
        :saves="featured ? 0 : app.saves" :highlight="highlight" :large="featured"
        :logo-style="vtStyle(app.id, 'row', 'logo')" :name-style="vtStyle(app.id, 'row', 'name')"
      />
    </NuxtLink>
    <OpenAppLink :app="app" :variant="featured ? 'solid' : 'tint'" />
  </article>
</template>
