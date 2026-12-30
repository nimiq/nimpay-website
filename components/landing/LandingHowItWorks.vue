<script setup lang="ts">
import homeNim480 from '~/assets/screenshots/home-nim-480.webp'
import homeUsdt480 from '~/assets/screenshots/home-usdt-480.webp'
import miniAppsFlow480 from '~/assets/screenshots/mini-apps-flow-480.webp'
import scannerActive480 from '~/assets/screenshots/scanner-active-480.webp'

const { t } = useI18n()

const STEPS = [
  { key: 'step1', src: homeNim480 },
  { key: 'step2', src: homeUsdt480 },
  { key: 'step3', src: scannerActive480 },
  { key: 'step4', src: miniAppsFlow480 },
]
</script>

<template>
  <CatalogShelf id="scan-pay-go" rail :title="t('landing.how.title')" :subtitle="t('landing.how.body')" class="shelf scroll-mt-28">
    <li v-for="(step, i) in STEPS" :key="step.key" class="step" :style="{ '--i': i }">
      <div class="number">
        {{ i + 1 }}
      </div>
      <img :src="step.src" alt="" width="480" height="1043" loading="lazy" decoding="async" class="screen">
      <h3 class="m-0 text-lg font-extrabold leading-tight tracking-[-0.01em] text-[var(--heading-contrast)]">
        {{ t(`landing.how.${step.key}.title`) }}
      </h3>
      <p class="m-0 mt-1 text-[15px] leading-normal text-secondary">
        {{ t(`landing.how.${step.key}.body`) }}
      </p>
      <StoreButtons v-if="i === 0" class="mt-3" />
    </li>
  </CatalogShelf>
</template>

<style scoped>
.shelf {
  view-timeline: --steps;
}

.step {
  position: relative;
  width: 252px;
  padding-left: 56px;
}

.number {
  position: absolute;
  top: 60px;
  left: -4px;
  color: var(--app-bg);
  font-size: 168px;
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.04em;
  paint-order: stroke fill;
  -webkit-text-stroke: 4px var(--catalog-outline);
}

.screen {
  position: relative;
  display: block;
  width: 100%;
  height: 268px;
  margin-bottom: 12px;
  border-radius: 16px;
  box-shadow: var(--catalog-art-shadow);
  object-fit: cover;
  object-position: top;
}

@media (min-width: 1024px) {
  .step {
    width: calc((100% - 60px) / 4);
    padding-left: 68px;
  }

  .number {
    top: 84px;
    font-size: 200px;
  }

  .screen {
    height: 340px;
  }
}

@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) and (min-width: 1024px) {
    .step {
      animation: deal linear both;
      animation-timeline: --steps;
      animation-range: entry 10% cover 42%;
    }
  }
}

@keyframes deal {
  from { transform: translateX(calc(var(--i) * -72px)); }
}
</style>
