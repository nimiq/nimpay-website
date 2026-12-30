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
  --brand-yellow-gradient: linear-gradient(135deg, var(--brand-yellow) 0%, var(--brand-yellow-deep) 100%);
  --heading-contrast: light-dark(var(--brand-navy), #f4f4f8);
  --catalog-navy: #1f2348;
  --catalog-outline: light-dark(#8486a0, #6268a6);
  --catalog-sky: light-dark(#03659f, #62bdf5);
  --catalog-sky-fill: #0478bb;
  --catalog-sky-gradient: radial-gradient(100% 100% at 100% 100%, #265dd7, #0478bb);
  --catalog-heart: #ff6b3d;
  --form-error: light-dark(#c22d1c, #ff9b8d);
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
  --border-subtle: light-dark(rgb(32 35 75 / 0.08), rgb(255 255 255 / 0.08));
  --border-default: light-dark(rgb(32 35 75 / 0.13), rgb(255 255 255 / 0.14));
  --border-strong: light-dark(rgb(32 35 75 / 0.22), rgb(255 255 255 / 0.22));
  --text-primary: light-dark(var(--brand-ink), #f4f4f8);
  --text-secondary: light-dark(rgb(32 37 54 / 0.72), rgb(255 255 255 / 0.82));
  --text-tertiary: light-dark(rgb(32 37 54 / 0.66), rgb(255 255 255 / 0.70));
  --dropdown-bg: light-dark(#ffffff, #171a37);
  --colors-evm-gradient: radial-gradient(100% 100% at 100% 100%, #3451D1 0%, #4D66DE 100%);
  --shadow-dropdown: 0 18px 48px light-dark(rgb(32 35 75 / 0.14), rgb(0 0 0 / 0.5)), 0 0 0 1px light-dark(rgb(32 35 75 / 0.06), rgb(255 255 255 / 0.04));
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
.clear-of-bars :is(a, button, input, select, textarea) {
  scroll-margin-block: calc(var(--site-header-height) + var(--bar-above, 0px) + 8px) calc(var(--bar-below, 0px) + 8px);
}

::view-transition-group(site-header),
::view-transition-group(site-nav) {
  z-index: 2;
}
::view-transition-group(catalog-title),
::view-transition-group(catalog-tabs),
::view-transition-group(art-controls) {
  z-index: 1;
}
::view-transition-old(root),
::view-transition-new(root) {
  animation-duration: 0.3s;
}

::view-transition-group(miniapp-art),
::view-transition-group(miniapp-logo),
::view-transition-group(miniapp-name),
::view-transition-group(catalog-search) {
  animation-duration: 0.42s;
  animation-timing-function: cubic-bezier(0.2, 0, 0, 1);
}
::view-transition-group(miniapp-art) {
  overflow: clip;
  border-radius: 20px;
}
::view-transition-old(miniapp-art),
::view-transition-new(miniapp-art) {
  height: 100%;
  object-fit: cover;
}
::view-transition-old(miniapp-name),
::view-transition-new(miniapp-name) {
  height: 100%;
  object-fit: contain;
  object-position: left center;
}
::view-transition-group(catalog-search) {
  z-index: 1;
  overflow: clip;
  border-radius: 999px;
}
::view-transition-old(catalog-search),
::view-transition-new(catalog-search) {
  height: 100%;
  object-fit: none;
  object-position: left center;
}

:root[data-entering][data-transition='forward'] .page-sheet {
  view-transition-name: page-sheet;
}
::view-transition-new(page-sheet) {
  animation: sheet-rise 0.5s cubic-bezier(0.16, 1, 0.3, 1) both;
}
@keyframes sheet-rise {
  from { opacity: 0; transform: translateY(72px); }
}

:root[data-transition='theme'] * {
  transition: none !important;
  view-transition-name: none !important;
}
:root[data-transition='theme']::view-transition-old(root),
:root[data-transition='theme']::view-transition-new(root) {
  animation: none;
  mix-blend-mode: normal;
}
</style>
