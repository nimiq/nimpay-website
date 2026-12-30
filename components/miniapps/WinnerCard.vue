<script setup lang="ts">
import type { CompetitionEntry } from '~/utils/competitionCatalog'

const props = defineProps<{ entry: CompetitionEntry }>()
const localePath = useLocalePath()
const { select, vtStyle } = useMiniAppViewTransition()
const cover = computed(() => ({ name: props.entry.name, logo: props.entry.logo, art: props.entry.award?.art ?? props.entry.logo }))
</script>

<template>
  <NuxtLink :to="localePath(`/miniapps/${entry.appId}`)" class="winner focus-ring" :style="cover.art !== cover.logo && vtStyle(entry.appId, 'winner', 'art')" @click="select(entry.appId, 'winner')">
    <CatalogArt :app="cover" look="bleed" class="art" />
    <MiniAppLogo :logo="entry.logo" url="" :name="entry.name" class="relative z-1 h-12 w-12 rounded-xl bg-white" :style="vtStyle(entry.appId, 'winner', 'logo')" />
    <span class="relative z-1 min-w-0">
      <strong class="block truncate text-lg font-extrabold leading-tight text-white" :style="vtStyle(entry.appId, 'winner', 'name')">{{ entry.name }}</strong>
      <span class="mt-0.5 flex items-center gap-1.5 text-sm font-semibold text-white/85">
        <CatalogIcon name="trophy" class="text-base text-[var(--brand-yellow)]" />
        <span class="truncate">{{ entry.award?.title }}</span>
      </span>
    </span>
  </NuxtLink>
</template>

<style scoped>
.winner {
  position: relative;
  display: flex;
  width: 290px;
  align-items: flex-end;
  gap: 12px;
  padding: 16px;
  overflow: hidden;
  border-radius: 18px;
  background: var(--catalog-navy);
  text-decoration: none;
  aspect-ratio: 16 / 9;
}

.winner::after {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgb(31 35 72 / 0) 40%, rgb(31 35 72 / 0.94) 88%);
  content: '';
}

.art[data-logo] {
  padding: 16px 16px 76px;
}

.winner:hover .art {
  transform: scale(1.04);
}

@media (min-width: 1024px) {
  .winner {
    width: 386px;
  }
}
</style>
