<script setup lang="ts">
import type { CompetitionIndex } from '~/utils/competitionCatalog'

const { t } = useI18n()
const route = useRoute()
const localePath = useLocalePath()
const { data } = await useFetch<CompetitionIndex>('/api/miniapps/competition')
const cycles = computed(() => data.value?.cycles ?? [])
const cycle = computed(() => cycles.value.find(item => item.cycle === route.query.cycle) ?? cycles.value[0])
const winners = computed(() => cycle.value?.entries.filter(entry => entry.award) ?? [])
const entrants = computed(() => cycle.value?.entries.filter(entry => !entry.award) ?? [])
const sections = computed(() => [
  { title: t('competition.winners'), entries: winners.value },
  { title: t('competition.entries'), entries: entrants.value },
])

useSeoMeta({ title: () => `${t('competition.title')  } · Nimiq Pay` })
</script>

<template>
  <article class="mx-auto max-w-4xl flex flex-col gap-10 py-12">
    <NuxtLink :to="localePath('/miniapps')" class="self-start text-sm font-bold focus-ring">
      {{ t('detail.directory') }}
    </NuxtLink>
    <h1 class="m-0 text-4xl font-black sm:text-6xl">
      {{ t('competition.title') }}
    </h1>

    <nav v-if="cycle" :aria-label="t('competition.title')" class="flex flex-wrap gap-3">
      <NuxtLink
        v-for="item in cycles"
        :key="item.cycle"
        :to="{ query: { cycle: item.cycle } }"
        :aria-current="item.cycle === cycle.cycle ? 'page' : undefined"
        class="rounded-full border border-[var(--border-default)] px-4 py-2 text-sm font-bold no-underline focus-ring"
        :class="item.cycle === cycle.cycle ? 'bg-[var(--brand-yellow)] text-[var(--brand-navy)]' : 'text-inherit'"
      >
        {{ t('competition.cycle', { number: item.cycle.slice(5) }) }}
      </NuxtLink>
    </nav>

    <template v-if="cycle">
      <section v-for="section in sections" :key="section.title" class="flex flex-col gap-4">
        <h2 class="m-0 text-2xl font-black">
          {{ section.title }}
        </h2>
        <ul class="m-0 grid list-none gap-3 p-0 sm:grid-cols-2">
          <li v-for="entry in section.entries" :key="entry.id">
            <NuxtLink
              :to="localePath(`/miniapps/${ entry.appId}`)"
              class="flex h-full flex-col gap-1 rounded-2xl border border-[var(--border-default)] bg-[var(--surface-1)] px-5 py-4 text-inherit no-underline hover:border-[var(--border-strong)] focus-ring"
            >
              <strong class="break-words">{{ entry.name }}</strong>
              <span class="text-sm text-secondary">{{ entry.award?.title || entry.category }}</span>
            </NuxtLink>
          </li>
        </ul>
      </section>
    </template>
    <p v-else class="text-secondary">
      {{ t('competition.unavailable') }}
    </p>
  </article>
</template>
