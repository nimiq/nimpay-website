<script setup lang="ts">
const gradientId = useId()
</script>

<template>
  <svg width="140" height="140" viewBox="0 0 140 140" aria-hidden="true">
    <defs>
      <linearGradient :id="gradientId" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#62bdf5" />
        <stop offset="100%" stop-color="var(--brand-yellow)" />
      </linearGradient>
    </defs>
    <g transform="translate(70 70)">
      <path
        d="M0 -56 L48 -28 L48 0 L-10 0 L-48 -28 Z"
        :fill="`url(#${gradientId})`"
        class="lid"
      />
      <path
        d="M0 -10 L48 -10 L48 28 L0 56 L-48 28 L-48 -10 L-10 -10"
        fill="none"
        :stroke="`url(#${gradientId})`"
        stroke-width="3"
        stroke-linejoin="round"
        class="base"
      />
      <circle cx="-6" cy="-4" r="3" fill="var(--catalog-navy)" stroke="#62bdf5" stroke-width="1.5" />
    </g>
  </svg>
</template>

<style scoped>
.lid {
  transform: translate(-6px, -4px);
}

.base {
  transform: translate(6px, 4px);
}

@media (prefers-reduced-motion: no-preference) {
  .lid,
  .base {
    animation: snap 0.5s cubic-bezier(0.16, 1, 0.3, 1) 0.25s backwards;
  }
}

@keyframes snap {
  from { transform: none; }
}
</style>
