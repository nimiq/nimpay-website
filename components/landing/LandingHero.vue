<script setup lang="ts">
import homeNim480 from '~/assets/screenshots/home-nim-480.webp'
import miniApps480 from '~/assets/screenshots/mini-apps-480.webp'
import scannerActive480 from '~/assets/screenshots/scanner-active-480.webp'

const { t } = useI18n()
const isLanguageChange = import.meta.client && document.documentElement.dataset.transition === 'swap'
</script>

<template>
  <section class="hero">
    <EcosystemBanner />
    <div class="stage" :class="{ still: isLanguageChange }">
      <HexShape class="hex" />
      <LandingPhoneShot :src="scannerActive480" alt="" :width="480" :height="1043" eager class="phone left" />
      <LandingPhoneShot :src="miniApps480" alt="" :width="480" :height="1043" eager class="phone right" />
      <LandingPhoneShot :src="homeNim480" :alt="t('landing.hero.phoneAlt')" :width="480" :height="1043" eager class="phone" />
    </div>
    <div class="content">
      <h1 class="title">
        {{ t('landing.hero.title') }}
      </h1>
      <p class="m-0 text-base leading-normal text-white/85 lg:text-xl">
        {{ t('landing.hero.subtitle') }}
      </p>
      <StoreButtons on="navy" class="mt-2" />
    </div>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  overflow: clip;
  background: var(--catalog-navy);
  color: #ffffff;
}

.stage {
  position: relative;
  height: 330px;
  margin-top: 8px;
  overflow: clip;
  background: var(--brand-yellow-gradient);
}

.stage::after {
  position: absolute;
  inset: 55% 0 0;
  background: linear-gradient(180deg, rgb(31 35 72 / 0), #1f2348);
  content: '';
}

.hex {
  position: absolute;
  top: -8%;
  left: 50%;
  width: 420px;
  color: rgb(255 255 255 / 0.22);
  transform: translateX(-50%);
}

.phone {
  --phone-width: 176px;

  position: absolute;
  top: 36px;
  left: calc(50% - var(--phone-width) / 2);
  animation: rise 0.8s cubic-bezier(0.16, 1, 0.3, 1) backwards;
}

.left,
.right {
  --phone-width: 150px;

  top: 76px;
}

.left {
  transform: translateX(-76%) rotate(-7deg);
}

.right {
  transform: translateX(76%) rotate(7deg);
}

.content {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 14px;
  margin-top: -28px;
  padding: 0 var(--catalog-gutter) calc(var(--catalog-sheet-overlap) + 36px);
}

.title {
  max-width: 460px;
  margin: 0;
  color: #ffffff;
  font-size: clamp(36px, 10.6vw, 44px);
  font-weight: 800;
  line-height: 1.05;
  letter-spacing: -0.02em;
  text-wrap: balance;
}

@keyframes rise {
  from { transform: translate(0, 70px); }
}

@media (min-width: 1024px) {
  .hero {
    display: grid;
    grid-template-rows: auto 1fr;
    min-height: clamp(560px, calc(100svh - 160px), 740px);
    background: radial-gradient(45% 80% at 88% 45%, rgb(255 199 44 / 0.34), transparent) var(--catalog-navy);
  }

  .stage {
    position: absolute;
    top: calc((100% + 44px - var(--catalog-sheet-overlap)) / 2);
    right: var(--catalog-gutter);
    width: min(50vw, 640px);
    height: auto;
    margin: 0;
    border-radius: 24px;
    box-shadow: 0 32px 70px -24px rgb(8 10 30 / 0.7);
    aspect-ratio: 4 / 3;
    transform: translateY(-50%);
  }

  .stage::after {
    content: none;
  }

  .hex {
    top: -4%;
    width: 88%;
  }

  .phone {
    --phone-width: 236px;

    top: 44px;
  }

  .left,
  .right {
    --phone-width: 204px;

    top: 104px;
  }

  .content {
    grid-row: 2;
    align-self: center;
    gap: 24px;
    max-width: calc(var(--catalog-gutter) + min(38vw, 500px));
    margin: 0;
    padding-right: 0;
    padding-bottom: calc(var(--catalog-sheet-overlap) + 24px);
  }

  .title {
    max-width: none;
    font-size: clamp(44px, 4.3vw, 62px);
    line-height: 1;
  }
}

.still .phone {
  animation: none;
}

@media (prefers-reduced-motion: reduce) {
  .phone {
    animation: none;
  }
}
</style>
