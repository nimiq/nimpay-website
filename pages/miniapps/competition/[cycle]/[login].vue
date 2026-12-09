<script setup lang="ts">
import type { CompetitionCatalogApp } from '~/utils/competitionCatalog'
import { buildOpenPath } from '~/utils/deeplink'

const { t } = useI18n()
const route = useRoute()
const localePath = useLocalePath()
const id = computed(() => [route.params.cycle, route.params.login].join('/'))
const { data } = await useFetch<{ app: CompetitionCatalogApp | null }>('/api/miniapps/catalog', { query: { id } })
const app = computed(() => data.value?.app)
if (!app.value)
  throw createError({ statusCode: 404, statusMessage: 'Competition entry not found', fatal: true })
if (app.value.id !== `competition/${  id.value}`)
  await navigateTo(localePath(`/miniapps/${  app.value.id}`), { redirectCode: 301 })

const launchPath = computed(() => app.value?.availability === 'reachable' ? buildOpenPath(app.value.url) : null)
useSeoMeta({ title: () => `${app.value?.name  } · Nimiq Pay`, description: () => app.value?.description })
</script>

<template>
  <article v-if="app" class="mx-auto max-w-4xl flex flex-col gap-10 py-12">
    <NuxtLink :to="{ path: localePath('/miniapps'), query: { cycle: route.params.cycle } }" class="self-start text-sm font-bold focus-ring">
      {{ t('competition.title') }}
    </NuxtLink>
    <header class="flex items-center gap-5">
      <MiniAppLogo :logo="app.logo" :name="app.name" :url="app.url" size="lg" />
      <div class="min-w-0">
        <h1 class="m-0 text-4xl font-black break-words sm:text-6xl">
          {{ app.name }}
        </h1>
        <p class="mt-2 text-lg text-secondary">
          {{ app.description }}
        </p>
      </div>
    </header>
    <div v-if="launchPath" class="max-w-sm">
      <OpenInPayCTA :deeplink="launchPath" :fallback-url="app.url" compact />
    </div>
    <p v-else class="m-0 text-secondary">
      {{ t('competition.launchUnavailable') }}
    </p>
    <CompetitionMiniAppMedia :submissions="app.submissions" />
  </article>
</template>
