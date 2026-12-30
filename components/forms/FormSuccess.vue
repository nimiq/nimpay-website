<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'

defineProps<{ title: string, body: string, result: { href: string, label: string }, back: { to: RouteLocationRaw, label: string } }>()

const card = useTemplateRef<HTMLElement>('card')
onMounted(() => {
  card.value?.focus({ preventScroll: true })
  card.value?.scrollIntoView({ block: 'center' })
})
</script>

<template>
  <section ref="card" tabindex="-1" class="success">
    <svg viewBox="0 0 64 64" class="h-16 w-16" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="32" cy="32" r="32" fill="var(--catalog-sky-fill)" class="disc" />
      <path d="m19 33 9 9 17-19" stroke="#ffffff" stroke-width="5" pathLength="1" class="check" />
    </svg>
    <h2 class="section-title">
      {{ title }}
    </h2>
    <p class="m-0 max-w-[46ch] text-base leading-relaxed text-secondary">
      {{ body }}
    </p>
    <div class="mt-2 flex flex-wrap justify-center gap-3">
      <a :href="result.href" target="_blank" rel="noopener" class="btn-primary focus-ring">
        {{ result.label }}
        <CatalogIcon name="external" />
      </a>
      <NuxtLink :to="back.to" class="btn-quiet min-h-13 focus-ring">
        {{ back.label }}
      </NuxtLink>
    </div>
    <slot />
  </section>
</template>

<style scoped>
.success {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 40px 0;
  outline: none;
  text-align: center;
}

.disc {
  transform-origin: center;
  animation: disc-in 0.45s cubic-bezier(0.16, 1, 0.3, 1) backwards;
}

.check {
  stroke-dasharray: 1;
  animation: check-in 0.4s cubic-bezier(0.2, 0, 0, 1) 0.2s backwards;
}

@keyframes disc-in {
  from { transform: scale(0.4); }
}

@keyframes check-in {
  from { stroke-dashoffset: 1; }
}

@media (prefers-reduced-motion: reduce) {
  .disc,
  .check {
    animation: none;
  }
}
</style>
