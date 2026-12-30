<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'

// vue-router compares paths without the query, so it would mark every catalog link as the current page.
defineProps<{ to: RouteLocationRaw, current?: boolean }>()
</script>

<template>
  <NuxtLink :to="to" :aria-current="current ? 'page' : undefined">
    <slot />
  </NuxtLink>
</template>
