<script setup lang="ts">
import { isMiniAppType } from '~/utils/miniApps'

const route = useRoute()
const typeParam = String(route.params.type ?? '')
const slugParam = String(route.params.slug ?? '')

if (!isMiniAppType(typeParam)) {
  throw createError({ statusCode: 404, statusMessage: 'Unknown mini app type', fatal: true })
}

const { data: listing } = await useMiniAppListing(`${typeParam}/${slugParam}`)

if (!listing.value) {
  throw createError({ statusCode: 404, statusMessage: 'Mini app not found', fatal: true })
}

const { name, description, developer, logo, url } = listing.value.app

useSeoMeta({
  title: `${name} · Nimiq Pay Mini Apps`,
  description,
  ogTitle: name,
  ogDescription: clampDescription(description),
})

defineOgImage('OgMiniApp', {
  title: name,
  description,
  developer: developer ?? undefined,
  logo,
  url,
  type: typeParam,
}, {
  // Card content is locale-independent (English app data), so all 5 localized
  // routes share one render. The same cacheKey lets the /open dispatch route
  // reuse this prerendered card instead of rendering at runtime.
  cacheKey: `miniapp-${typeParam}-${slugParam}`,
})
</script>

<template>
  <MiniAppDetail v-if="listing" :listing="listing" />
</template>
