<script setup lang="ts">
import type { MiniAppCatalog } from '~/utils/miniAppCatalog'
import { discoverShelves } from '~/utils/miniAppCatalog'

const { t } = useI18n()
const { data: showcase } = await useAsyncData('landing-mini-apps', () => $fetch<MiniAppCatalog>('/api/miniapps/catalog'), {
  transform: catalog => ({ apps: discoverShelves(catalog).hero, total: catalog.apps.length }),
})

useSeoMeta({
  title: () => t('landing.metaTitle'),
  description: () => t('landing.metaDescription'),
  ogTitle: () => t('landing.metaTitle'),
  ogDescription: () => clampDescription(t('landing.metaDescription')),
})

defineOgImage('LandingCard', {
  title: t('landing.hero.title'),
})
</script>

<template>
  <div>
    <LandingHero />
    <PageSheet>
      <LandingFacts :count="showcase?.total ?? 0" />
      <LandingFeatures />
      <LandingValues />
      <LandingHowItWorks />
      <LandingAssets />
      <LandingMiniApps v-if="showcase?.apps.length" v-bind="showcase" />
      <LandingFaq />
      <LandingDownload />
    </PageSheet>
  </div>
</template>
