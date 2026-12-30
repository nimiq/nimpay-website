<script setup lang="ts">
const { t } = useI18n()
const COPIES = 3

const rows = computed(() => [
  { key: 'filled', items: [t('landing.marquee.selfCustodial'), t('landing.marquee.miniApps'), t('landing.marquee.zeroFees')] },
  { key: 'outlined', items: [t('landing.marquee.secureWallet'), t('landing.marquee.globalAccess'), t('landing.marquee.scanPay')] },
])
</script>

<template>
  <CatalogShelf :title="t('landing.marquee.title')" :subtitle="t('landing.marquee.body')" class="values">
    <div class="rows">
      <div v-for="row in rows" :key="row.key" class="row" :class="row.key">
        <ul v-for="copy in COPIES" :key="copy" class="words" :aria-hidden="copy > 1 || undefined">
          <li v-for="item in row.items" :key="item" class="word">
            {{ item }}
            <HexShape class="hex" />
          </li>
        </ul>
      </div>
    </div>
  </CatalogShelf>
</template>

<style scoped>
.values {
  view-timeline: --values;
}

.rows {
  margin: 0 calc(-1 * var(--catalog-gutter));
  overflow: clip;
}

.row {
  display: flex;
  width: max-content;
}

.words {
  display: flex;
  margin: 0;
  padding: 0;
  list-style: none;
}

.word {
  display: flex;
  align-items: center;
  gap: 0.36em;
  margin-right: 0.36em;
  font-size: clamp(48px, 9vw, 124px);
  font-weight: 800;
  line-height: 1.24;
  letter-spacing: -0.035em;
  white-space: nowrap;
}

.filled {
  color: var(--heading-contrast);
}

.outlined {
  letter-spacing: 0;
  color: var(--app-bg);
  paint-order: stroke fill;
  -webkit-text-stroke: 4px var(--catalog-outline);
  transform: translateX(-12%);
}

.hex {
  width: 0.4em;
  height: auto;
  color: var(--brand-yellow);
}

@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .row {
      animation: drift linear both;
      animation-timeline: --values;
    }

    .outlined {
      animation-direction: reverse;
    }
  }
}

@keyframes drift {
  from { transform: translateX(-2%); }
  to { transform: translateX(-24%); }
}
</style>
