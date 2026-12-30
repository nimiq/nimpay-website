<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'

const props = defineProps<{ to: RouteLocationRaw, label: string, alsoBackTo?: RouteLocationRaw }>()
const router = useRouter()

function goBack(event: MouseEvent) {
  const previous = router.options.history.state.back
  const opensElsewhere = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey
  if (opensElsewhere || typeof previous !== 'string')
    return
  const { path } = router.resolve(previous)
  if ([props.to, props.alsoBackTo].some(page => page && router.resolve(page).path === path)) {
    event.preventDefault()
    router.back()
  }
}
</script>

<template>
  <CatalogNavLink :to="to" :aria-label="label" class="icon-button focus-ring" @click.capture="goBack">
    <CatalogIcon name="back" />
  </CatalogNavLink>
</template>
