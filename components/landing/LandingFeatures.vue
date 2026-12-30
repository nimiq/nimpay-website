<script setup lang="ts">
import homeNim480 from '~/assets/screenshots/home-nim-480.webp'
import homeUsdt480 from '~/assets/screenshots/home-usdt-480.webp'
import miniApps480 from '~/assets/screenshots/mini-apps-480.webp'

const { t } = useI18n()
const localePath = useLocalePath()

const cards = computed(() => [
  {
    key: 'payments',
    src: homeNim480,
    alt: t('landing.hero.phoneAlt'),
    tint: 'var(--brand-yellow-gradient)',
    to: '#scan-pay-go',
  },
  {
    key: 'currencies',
    src: homeUsdt480,
    alt: t('landing.features.currencies.alt'),
    tint: 'var(--catalog-sky-gradient)',
    to: '#download',
  },
  {
    key: 'rewards',
    src: miniApps480,
    alt: t('landing.features.rewards.alt'),
    tint: 'var(--catalog-navy)',
    to: localePath('/miniapps'),
  },
])
</script>

<template>
  <CatalogShelf id="how-it-works" rail :title="t('landing.features.title')" :subtitle="t('landing.features.subtitle')" class="shelf scroll-mt-28">
    <li v-for="card in cards" :key="card.key" class="item">
      <NuxtLink :to="card.to" class="card focus-ring">
        <div class="tile" :style="{ background: card.tint }">
          <LandingPhoneShot :src="card.src" :alt="card.alt" :width="480" :height="1043" class="phone" />
        </div>
        <h3 class="m-0 text-lg font-extrabold leading-tight tracking-[-0.01em] text-[var(--heading-contrast)] lg:text-xl">
          {{ t(`landing.features.${card.key}.title`) }}
        </h3>
        <p class="m-0 mt-1.5 text-[15px] leading-normal text-secondary lg:text-base">
          {{ t(`landing.features.${card.key}.body`) }}
        </p>
      </NuxtLink>
    </li>
  </CatalogShelf>
</template>

<style scoped>
.shelf {
  view-timeline: --features;
}

.item {
  width: min(78vw, 320px);
}

.card {
  display: block;
  border-radius: 18px;
  color: inherit;
  text-decoration: none;
}

.tile {
  display: grid;
  justify-items: center;
  height: 260px;
  margin-bottom: 14px;
  padding-top: 32px;
  overflow: clip;
  border-radius: 18px;
}

.phone {
  --phone-width: 172px;

  transition: translate 0.35s cubic-bezier(0.2, 0, 0, 1);
}

.card:hover .phone {
  translate: 0 -8px;
}

@media (min-width: 1024px) {
  .item {
    width: calc((100% - 40px) / 3);
  }

  .tile {
    height: 320px;
    padding-top: 40px;
  }

  .phone {
    --phone-width: 216px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .phone {
    transition: none;
  }
}

@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .phone {
      animation: phone-rise linear both;
      animation-timeline: --features;
      animation-range: entry 0% cover 45%;
    }
  }
}

@keyframes phone-rise {
  from { transform: translateY(110px); }
}
</style>
