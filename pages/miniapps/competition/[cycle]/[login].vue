<script setup lang="ts">
const route = useRoute()
const localePath = useLocalePath()
const id = [route.params.cycle, route.params.login].join('/')

const { data: listing } = await useMiniAppListing(id)
if (!listing.value)
  throw createError({ statusCode: 404, statusMessage: 'Competition entry not found', fatal: true })

const { app, about } = listing.value
if (app.id !== `competition/${id}`)
  await navigateTo(localePath(`/miniapps/${app.id}`), { redirectCode: 301 })

useSeoMeta({
  title: `${app.name} · Nimiq Pay`,
  description: clampDescription(about),
  ogTitle: app.name,
  ogDescription: clampDescription(about),
})
</script>

<template>
  <MiniAppDetail v-if="listing" :listing="listing" />
</template>
