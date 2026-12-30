<script setup lang="ts">
import type { CompetitionIndex } from '~/utils/competitionCatalog'

definePageMeta({ scrollToTop: (to, from) => to.query.cycle !== from.query.cycle })

const { t } = useI18n()
const route = useRoute()
const localePath = useLocalePath()
const { select, vtStyle } = useMiniAppViewTransition()
const { data } = await useFetch<CompetitionIndex>('/api/miniapps/competition')
const cycles = computed(() => data.value?.cycles ?? [])
const cycle = computed(() => cycles.value.find(item => item.cycle === route.query.cycle) ?? cycles.value[0])
const winners = computed(() => cycle.value?.entries.filter(entry => entry.award) ?? [])
const entrants = computed(() => cycle.value?.entries.filter(entry => !entry.award) ?? [])

useSeoMeta({ title: () => `${t('competition.title')} · Nimiq Pay` })
</script>

<template>
  <article>
    <PageHero :title="t('competition.title')" :back="{ to: localePath('/miniapps'), label: t('detail.back') }">
      <nav v-if="cycle" data-still :aria-label="t('competition.title')" class="cycles">
        <CatalogNavLink v-for="item in cycles" :key="item.cycle" :to="{ query: { cycle: item.cycle } }" :current="item === cycle" class="cycle focus-ring">
          {{ t('competition.cycle', { number: item.cycle.slice(5) }) }}
          <div v-if="item === cycle" class="underline-bar" />
        </CatalogNavLink>
      </nav>
    </PageHero>

    <PageSheet>
      <template v-if="cycle">
        <CatalogShelf v-if="winners.length" :key="cycle.cycle" rail :title="t('competition.winners')">
          <li v-for="entry in winners" :key="entry.id">
            <WinnerCard :entry="entry" />
          </li>
        </CatalogShelf>
        <section v-if="entrants.length">
          <h2 class="section-title mb-1.5 lg:mb-3">
            {{ t('competition.entries') }} <small class="ml-1 text-sm font-semibold text-tertiary lg:text-lg">{{ entrants.length }}</small>
          </h2>
          <ul class="m-0 grid list-none grid-cols-1 gap-x-10 p-0 md:grid-cols-2 xl:grid-cols-3">
            <li v-for="entry in entrants" :key="entry.id" class="min-w-0 border-b border-[var(--border-subtle)] py-3">
              <NuxtLink :to="localePath(`/miniapps/${entry.appId}`)" class="flex items-center gap-3 rounded-2xl text-inherit no-underline focus-ring" @click="select(entry.appId, 'row')">
                <MiniAppSummary
                  :name="entry.name" :logo="entry.logo" url="" :type="null" :subtitle="entry.category" class="flex-1"
                  :logo-style="vtStyle(entry.appId, 'row', 'logo')" :name-style="vtStyle(entry.appId, 'row', 'name')"
                />
                <CatalogIcon name="next" class="text-xl text-tertiary" />
              </NuxtLink>
            </li>
          </ul>
        </section>
      </template>
      <p v-else class="m-0 py-10 text-center text-secondary">
        {{ t('competition.unavailable') }}
      </p>
    </PageSheet>
  </article>
</template>

<style scoped>
.cycles {
  display: flex;
  flex-wrap: wrap;
  gap: 0 28px;
}

.cycle {
  position: relative;
  padding: 10px 0 14px;
  border-radius: 6px;
  color: #ffffff;
  font-size: 17px;
  font-weight: 700;
  text-decoration: none;
  white-space: nowrap;
  opacity: 0.8;
  transition: opacity 0.2s ease-out;
}

.cycle:hover,
.cycle[aria-current] {
  opacity: 1;
}

.underline-bar {
  position: absolute;
  bottom: 6px;
  left: calc(50% - 11px);
  width: 22px;
  height: 3px;
  border-radius: 2px;
  background: #ffffff;
  view-transition-name: cycle-underline;
}
</style>
