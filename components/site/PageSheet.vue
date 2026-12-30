<script setup lang="ts">
withDefaults(defineProps<{ overHero?: boolean }>(), { overHero: true })
</script>

<template>
  <div class="page-sheet" :class="{ 'over-hero': overHero }">
    <slot />
  </div>
</template>

<style scoped>
.page-sheet {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  gap: 36px;
  min-height: 60svh;
  padding: 16px var(--catalog-gutter) 40px;
  background: var(--app-bg);
}

.over-hero {
  margin-top: calc(-1 * var(--catalog-sheet-overlap));
  padding-top: var(--catalog-sheet-overlap);
  border-radius: var(--catalog-sheet-overlap) var(--catalog-sheet-overlap) 0 0;
}

@media (min-width: 1024px) {
  .page-sheet {
    gap: 72px;
    padding-block: 32px 64px;
  }

  .over-hero {
    padding-top: 56px;
  }
}
</style>
