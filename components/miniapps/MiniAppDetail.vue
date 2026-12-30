<script setup lang="ts">
import type { MiniAppListing } from '~/utils/miniAppCatalog'
import { labelForType } from '~/utils/miniAppType'

const props = defineProps<{ listing: MiniAppListing }>()

const LONG_TEXT = 140

const { t } = useI18n()
const localePath = useLocalePath()

const app = computed(() => props.listing.app)
const group = computed(() => t(`catalog.groups.${app.value.group}`))
const facts = computed(() => app.value.type && [
  { label: t('detail.category'), value: group.value },
  { label: t('catalog.payWith'), value: app.value.type === 'nimiq' ? 'NIM' : 'USDT' },
  { label: t('detail.network'), value: labelForType(app.value.type) },
])

const expanded = shallowRef(false)
const isLong = computed(() => props.listing.about.length > LONG_TEXT)

const hero = useTemplateRef<HTMLElement>('hero')
const isHeroGone = useBehindHeader(hero, 83)
const showBar = computed(() => props.listing.isLaunchable && isHeroGone.value)
</script>

<template>
  <article class="clear-of-bars mx-[calc(50%-50vw)] -my-8 sm:-my-12">
    <div ref="hero">
      <DetailHero :app="app" :is-launchable="listing.isLaunchable" />
    </div>
    <div class="sheet" style="--bar-below: 72px">
      <div class="main">
        <dl v-if="facts" class="facts">
          <div v-for="fact in facts" :key="fact.label" class="min-w-0 flex-1 px-2 text-center">
            <dt class="text-[11px] font-bold uppercase tracking-[0.08em] text-tertiary">
              {{ fact.label }}
            </dt>
            <dd class="m-0 mt-0.5 font-bold text-[var(--heading-contrast)]">
              {{ fact.value }}
            </dd>
          </div>
        </dl>
        <MiniAppScreenshotGallery v-if="listing.screenshots.length" :name="app.name" :screenshots="listing.screenshots" />
        <section>
          <h2 class="m-0 mb-2 text-xl font-extrabold tracking-[-0.01em] text-[var(--heading-contrast)] lg:mb-4 lg:text-[28px]">
            {{ t('catalog.about') }}
          </h2>
          <p class="m-0 max-w-[68ch] whitespace-pre-line text-[15px] leading-relaxed text-secondary lg:text-lg" :class="{ 'line-clamp-3 lg:line-clamp-none': isLong && !expanded }">
            {{ listing.about }}
          </p>
          <button
            v-if="isLong && !expanded" type="button"
            class="mt-1 cursor-pointer rounded border-none bg-transparent p-0 py-1 text-[15px] font-bold text-[var(--catalog-sky)] hover:underline focus-ring lg:hidden"
            @click="expanded = true"
          >
            {{ t('catalog.readMore') }}
          </button>
        </section>
        <CatalogShelf
          v-if="listing.related.length" rail :title="t('catalog.related')"
          :action="{ label: t('catalog.seeAll'), to: { path: localePath('/miniapps'), ...catalogLink({ tab: app.group }) } }"
        >
          <li v-for="item in listing.related" :key="item.id">
            <RelatedCard :app="item" />
          </li>
        </CatalogShelf>
      </div>
      <aside class="flex flex-col gap-6">
        <DetailInformation :listing="listing" />
        <StoreButtons v-if="listing.isLaunchable" class="hidden lg:grid" />
        <NuxtLink
          v-if="listing.isListed" :to="localePath(`/miniapps/${app.id}/report`)"
          class="self-start rounded text-sm font-bold !text-[var(--text-tertiary)] no-underline hover:underline focus-ring"
        >
          {{ t('detail.report') }}
        </NuxtLink>
      </aside>
    </div>
    <div class="bar-anchor">
      <Transition name="bar">
        <div v-if="showBar" class="bar">
          <MiniAppLogo :logo="app.logo" :url="app.url" :name="app.name" class="h-10 w-10 rounded-[10px] bg-white" />
          <div class="min-w-0 flex-1">
            <strong class="block truncate font-bold text-[var(--heading-contrast)]">{{ app.name }}</strong>
            <span class="block truncate text-[13px] text-tertiary">{{ group }}</span>
          </div>
          <OpenAppLink :app="app" variant="bar" />
        </div>
      </Transition>
    </div>
  </article>
</template>

<style scoped>
.sheet {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  gap: 32px;
  margin-top: calc(-1 * var(--catalog-sheet-overlap));
  padding: 24px var(--catalog-gutter) 120px;
  border-radius: var(--catalog-sheet-overlap) var(--catalog-sheet-overlap) 0 0;
  background: var(--app-bg);
}

.main {
  display: flex;
  flex-direction: column;
  gap: 32px;
  min-width: 0;
}

.facts {
  display: flex;
  margin: 0;
  padding: 14px 6px;
  border-radius: 16px;
  background: var(--surface-1);
  box-shadow: var(--catalog-card-shadow);
}

.facts > * + * {
  border-left: 1px solid var(--border-subtle);
}

.bar-anchor {
  position: sticky;
  bottom: 0;
  z-index: 10;
  height: 0;
}

.bar {
  position: absolute;
  inset: auto 0 0;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px var(--catalog-gutter) max(14px, env(safe-area-inset-bottom));
  border-radius: 24px 24px 0 0;
  background: light-dark(#ffffff, #1d2142);
  box-shadow: 0 -6px 24px rgb(31 35 72 / 0.14);
}

.bar-enter-active,
.bar-leave-active {
  transition: transform 0.3s cubic-bezier(0.2, 0, 0, 1);
}

.bar-enter-from,
.bar-leave-to {
  transform: translateY(110%);
}

@media (min-width: 1024px) {
  .sheet {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 340px;
    gap: 88px;
    align-items: start;
    padding-top: 56px;
  }

  .main {
    --catalog-gutter: 4px;

    gap: 64px;
  }

  .facts {
    padding: 20px 8px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .bar-enter-active,
  .bar-leave-active {
    transition: none;
  }
}
</style>
