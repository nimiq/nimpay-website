<script setup lang="ts">
const route = useRoute()
const localePath = useLocalePath()

await navigateTo({
  path: localePath('/miniapps'),
  query: { ...route.query, cycle: route.query.cycle || 'all' },
}, { redirectCode: 301 })
</script>

<template>
  <div />
</template>
