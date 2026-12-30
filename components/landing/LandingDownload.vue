<script setup lang="ts">
import homeUsdt480 from '~/assets/screenshots/home-usdt-480.webp'

const { t } = useI18n()
</script>

<template>
  <section id="download" class="panel scroll-mt-28">
    <HexShape class="hex" />
    <div class="relative flex flex-col items-start gap-3 lg:gap-4">
      <h2 class="title">
        {{ t('landing.download.title') }}
      </h2>
      <p class="m-0 text-base font-semibold text-[var(--brand-navy)] md:max-w-[20rem] lg:max-w-none lg:text-xl">
        {{ t('landing.download.body') }}
      </p>
      <StoreButtons on="yellow" class="mt-3" />
    </div>
    <LandingPhoneShot :src="homeUsdt480" alt="" :width="480" :height="1043" class="phone" />
  </section>
</template>

<style scoped>
.panel {
  position: relative;
  padding: 36px 24px 40px;
  overflow: clip;
  border-radius: 28px;
  background: var(--brand-yellow-gradient);
  view-timeline: --download;
}

.hex {
  position: absolute;
  top: -20%;
  right: -14%;
  width: 75%;
  color: rgb(255 255 255 / 0.22);
}

.title {
  max-width: 14ch;
  margin: 0;
  color: var(--brand-navy);
  font-size: 34px;
  font-weight: 800;
  line-height: 1.05;
  letter-spacing: -0.02em;
  text-wrap: balance;
}

.phone {
  display: none;
}

@media (min-width: 768px) {
  .panel {
    padding: 64px 56px;
  }

  .hex {
    top: -30%;
    right: -6%;
    width: 52%;
  }

  .phone {
    --phone-width: 230px;

    position: absolute;
    top: 48px;
    right: 9%;
    display: block;
    transform: rotate(6deg);
  }
}

@media (min-width: 1024px) {
  .title {
    font-size: 52px;
    line-height: 1;
  }
}

@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .phone {
      animation: phone-rise linear both;
      animation-timeline: --download;
      animation-range: entry 0% cover 50%;
    }
  }
}

@keyframes phone-rise {
  from { transform: translateY(180px) rotate(0deg); }
}
</style>
