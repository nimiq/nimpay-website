<script setup lang="ts">
import type { MiniAppGroup } from '~/utils/miniAppCatalog'
import { MINI_APP_GROUPS } from '~/utils/miniAppCatalog'

const props = defineProps<{ title: string, tab: MiniAppGroup | null, overHero: boolean, pinned: boolean }>()

const { t, locale } = useI18n()
const { groupLabel } = useMiniAppGroups()

const tabs = computed(() => [
  { tab: null, label: t('catalog.discover') },
  ...MINI_APP_GROUPS.map(tab => ({ tab, label: groupLabel(tab) })),
])

const titleRow = useTemplateRef<HTMLElement>('titleRow')
const isTitleGone = useBehindHeader(titleRow, 1)
const isOverArt = computed(() => props.overHero && !props.pinned)
const isFrosted = computed(() => isOverArt.value && isTitleGone.value)

const nav = useTemplateRef<HTMLElement>('nav')
const underline = shallowRef<number>()

function placeUnderline() {
  const current = nav.value?.querySelector<HTMLElement>('[aria-current]')
  if (!nav.value || !current)
    return
  underline.value = current.offsetLeft + current.offsetWidth / 2 - 11
  nav.value.scrollLeft = current.offsetLeft - (nav.value.clientWidth - current.offsetWidth) / 2
}

watch([() => props.tab, locale], placeUnderline, { flush: 'post' })
onMounted(() => {
  const observer = new ResizeObserver(placeUnderline)
  observer.observe(nav.value!)
  onBeforeUnmount(() => observer.disconnect())
})
</script>

<template>
  <div ref="titleRow" class="title-row" :class="overHero ? 'text-white' : 'text-[var(--heading-contrast)]'">
    <h1 class="m-0 truncate text-[22px] font-extrabold leading-tight tracking-[-0.01em] text-inherit lg:text-[28px]">
      {{ title }}
    </h1>
  </div>
  <div class="tab-row" :class="{ dark: isOverArt, frosted: isFrosted, pinned }">
    <nav ref="nav" data-still class="tabs scrollbar-none" :aria-label="t('catalog.title')">
      <CatalogNavLink
        v-for="item in tabs" :key="item.tab ?? 'discover'"
        :to="catalogLink({ tab: item.tab })" :current="item.tab === tab"
        class="tab focus-ring"
      >
        {{ item.label }}
      </CatalogNavLink>
      <div v-if="underline !== undefined" class="underline-bar" :style="{ transform: `translateX(${underline}px)` }" aria-hidden="true" />
    </nav>
    <CatalogNavLink :to="catalogLink({ q: '', tab })" class="search focus-ring" :aria-label="t('catalog.search')">
      <CatalogIcon name="search" class="text-lg" />
      <span class="hidden truncate lg:block">{{ t('catalog.searchPlaceholder') }}</span>
    </CatalogNavLink>
  </div>
</template>

<style scoped>
.title-row {
  position: relative;
  z-index: 3;
  display: flex;
  align-items: flex-end;
  height: 60px;
  padding: 0 var(--catalog-gutter) 4px;
  view-transition-name: catalog-title;
}

.tab-row {
  position: sticky;
  top: var(--site-header-height);
  z-index: 20;
  display: flex;
  align-items: center;
  gap: 12px;
  height: 56px;
  padding: 0 var(--catalog-gutter);
  color: var(--heading-contrast);
  transition: background-color 0.2s ease-out, color 0.2s ease-out, box-shadow 0.2s ease-out;
  view-transition-name: catalog-tabs;
}

.tab-row.dark {
  color: #ffffff;
}

.tab-row.frosted {
  background: rgb(31 35 72 / 0.88);
  backdrop-filter: blur(16px);
}

.tab-row.pinned {
  background: var(--app-bg);
  box-shadow: 0 1px 0 var(--border-subtle), 0 6px 18px -6px rgb(31 35 72 / 0.16);
  clip-path: inset(0 0 -24px);
}

.tabs {
  position: relative;
  display: flex;
  flex: 1;
  gap: 22px;
  min-width: 0;
  overflow-x: auto;
}

.tab {
  flex: none;
  padding: 10px 0 14px;
  border-radius: 6px;
  color: inherit;
  font-size: 16px;
  font-weight: 700;
  text-decoration: none;
  opacity: 0.8;
  outline-offset: -2px;
  transition: opacity 0.2s ease-out;
}

.tab:hover,
.tab[aria-current] {
  opacity: 1;
}

.underline-bar {
  position: absolute;
  bottom: 6px;
  left: 0;
  width: 22px;
  height: 3px;
  border-radius: 2px;
  background: var(--catalog-sky);
  transition: transform 0.25s cubic-bezier(0.2, 0, 0, 1);
}

.dark .underline-bar {
  background: #ffffff;
}

.search {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 44px;
  height: 44px;
  border-radius: 999px;
  background: var(--surface-3);
  color: inherit;
  font-size: 15px;
  font-weight: 600;
  text-decoration: none;
  transition: background-color 0.2s ease-out;
  view-transition-name: catalog-search;
}

.search:hover {
  background: var(--border-default);
}

.dark .search {
  background: rgb(255 255 255 / 0.16);
}

.dark .search:hover {
  background: rgb(255 255 255 / 0.26);
}

@media (min-width: 1024px) {
  .tabs {
    gap: 32px;
  }

  .tab {
    font-size: 17px;
  }

  .search {
    justify-content: flex-start;
    width: 300px;
    padding: 0 18px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .underline-bar {
    transition: none;
  }
}
</style>
