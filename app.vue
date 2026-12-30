<script setup lang="ts">
import { MotionConfig } from 'motion-v'

const localeHead = useLocaleHead()
const { mode, resolved } = useTheme()

useHead({
  htmlAttrs: {
    lang: () => localeHead.value.htmlAttrs?.lang ?? 'en',
    'data-theme': () => mode.value ?? undefined,
  },
  link: () => localeHead.value.link ?? [],
  meta: () => [
    ...(localeHead.value.meta ?? []),
    { name: 'theme-color', content: resolved.value === 'light' ? '#ffffff' : '#1f2348' },
  ],
})

// Site-wide OG/Twitter defaults; pages override per-key as needed.
useSeoMeta({ ogSiteName: 'Nimiq Pay', ogType: 'website', twitterCard: 'summary_large_image' })
</script>

<template>
  <MotionConfig reduced-motion="user">
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </MotionConfig>
</template>

<style>
:root {
  color-scheme: light dark;
  --brand-navy: #20234b;
  --brand-ink: #151620;
  --brand-yellow: #ffc72c;
  --brand-yellow-deep: #f2b600;
  --brand-blue: #147af3;
  --brand-yellow-gradient: linear-gradient(135deg, var(--brand-yellow) 0%, var(--brand-yellow-deep) 100%);
  --chip-blue-bg: light-dark(#eaf3ff, rgb(20 122 243 / 0.18));
  --chip-blue-text: light-dark(#1769e0, #8ec2ff);
  --heading-contrast: light-dark(var(--brand-navy), #f4f4f8);
  --card-hover-bg: light-dark(#ffffff, rgb(255 255 255 / 0.08));
  --catalog-navy: #1f2348;
  --catalog-sky: light-dark(#03659f, #62bdf5);
  --catalog-sky-fill: #0478bb;
  --catalog-sky-gradient: radial-gradient(100% 100% at 100% 100%, #265dd7, #0478bb);
  --catalog-heart: #ff6b3d;
  --catalog-text-scrim: linear-gradient(180deg, rgb(31 35 72 / 0) 30px, rgb(31 35 72 / 0.82) 112px, #1f2348 170px);
  --catalog-art-shadow: 0 1.5px 3px rgb(31 35 72 / 0.05), 0 6px 18px rgb(31 35 72 / 0.08);
  --catalog-card-shadow: 0 1.5px 3px rgb(31 35 72 / 0.05), 0 4px 16px rgb(31 35 72 / 0.07);
  --catalog-row-shadow: 0 3px 14px rgb(31 35 72 / 0.08);
  --catalog-sheet-overlap: 28px;
  --catalog-gutter: max(20px, calc((100vw - 1216px) / 2));
  --site-header-height: 77px;
  --app-bg: light-dark(#f6f7f9, #11142d);
  --app-fg: light-dark(var(--brand-ink), #f4f4f8);
  --header-bg: light-dark(rgb(255 255 255 / 0.88), rgb(17 20 45 / 0.88));
  --header-border: light-dark(rgb(32 35 75 / 0.08), rgb(255 255 255 / 0.06));
  --surface-1: light-dark(#ffffff, rgb(255 255 255 / 0.05));
  --surface-2: light-dark(#f0f2f5, rgb(255 255 255 / 0.08));
  --surface-3: light-dark(#e9edf3, rgb(255 255 255 / 0.12));
  --surface-hover: light-dark(#eaedf2, rgb(255 255 255 / 0.12));
  --border-subtle: light-dark(rgb(32 35 75 / 0.08), rgb(255 255 255 / 0.08));
  --border-default: light-dark(rgb(32 35 75 / 0.13), rgb(255 255 255 / 0.14));
  --border-strong: light-dark(rgb(32 35 75 / 0.22), rgb(255 255 255 / 0.22));
  --text-primary: light-dark(var(--brand-ink), #f4f4f8);
  --text-secondary: light-dark(rgb(32 37 54 / 0.72), rgb(255 255 255 / 0.82));
  --text-tertiary: light-dark(rgb(32 37 54 / 0.58), rgb(255 255 255 / 0.70));
  --text-label: light-dark(rgb(32 37 54 / 0.50), rgb(255 255 255 / 0.72));
  --text-muted: light-dark(rgb(32 37 54 / 0.64), rgb(255 255 255 / 0.74));
  --text-faint: light-dark(rgb(32 37 54 / 0.48), rgb(255 255 255 / 0.60));
  --dropdown-bg: light-dark(#ffffff, #171a37);
  --strip-bg: light-dark(#eaf3ff, rgb(41 44 77 / 1));
  --card-shadow: light-dark(0 22px 70px rgb(32 35 75 / 0.08), 0 22px 70px rgb(0 0 0 / 0.34));
  --button-shadow: 0 14px 34px rgb(32 35 75 / 0.12);
  --colors-evm-gradient: radial-gradient(100% 100% at 100% 100%, #3451D1 0%, #4D66DE 100%);
  --shadow-dropdown:
    light-dark(0 18px 48px rgb(32 35 75 / 0.14), 0 18px 48px rgb(0 0 0 / 0.5)),
    light-dark(0 0 0 1px rgb(32 35 75 / 0.06), 0 0 0 1px rgb(255 255 255 / 0.04));
}
:root[data-theme="light"] { color-scheme: light; }
:root[data-theme="dark"] { color-scheme: dark; }
@media (min-width: 640px) {
  :root { --catalog-gutter: max(32px, calc((100vw - 1216px) / 2)); }
}
html, body, #__nuxt {
  min-height: 100%;
  background: var(--app-bg);
  color: var(--app-fg);
  -webkit-font-smoothing: antialiased;
  transition: background-color 180ms ease, color 180ms ease;
  font-feature-settings: "ss01" on, "cv01" on;
}
/* Full-bleed landing strips are 100vw wide; clip the scrollbar-width overhang. */
html, body {
  overflow-x: clip;
}
.clear-of-bars :is(a, button, input, select) {
  scroll-margin-block: calc(var(--site-header-height) + var(--bar-above, 0px) + 8px) calc(var(--bar-below, 0px) + 8px);
}

/* Shared-element morph for mini app logo + name (see useMiniAppViewTransition) */
::view-transition-old(miniapp-logo),
::view-transition-new(miniapp-logo) {
  animation-duration: 0.28s;
}
/* keep text snapshots crisp while morphing between very different sizes */
::view-transition-old(miniapp-name),
::view-transition-new(miniapp-name) {
  animation-duration: 0.28s;
  height: 100%;
  object-fit: contain;
  object-position: left center;
}
</style>
