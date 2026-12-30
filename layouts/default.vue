<script setup lang="ts">
import { motion } from 'motion-v'
import { DialogClose, DialogContent, DialogOverlay, DialogPortal, DialogRoot, DialogTitle, DialogTrigger } from 'reka-ui'

const route = useRoute()
const getRouteBaseName = useRouteBaseName()

const isLanding = computed(() => getRouteBaseName(route) === 'index')
const showSubmit = computed(() => route.path.includes('/miniapps'))

const menuOpen = ref(false)
// Safety net for anchor links (e.g. #download) that DialogClose can't always catch.
watch(() => route.fullPath, () => { menuOpen.value = false })
</script>

<template>
  <div class="min-h-screen flex flex-col">
    <header class="site-header">
      <div class="flex items-center gap-3 md:gap-7 min-w-0">
        <NuxtLink :to="$localePath('/')" class="flex items-center min-h-11 gap-2.5 rounded-lg no-underline shrink-0 focus-ring" aria-label="Nimiq Pay">
          <!-- Landing shows the wordmark on sm+; everywhere else (and landing on mobile) shows the compact hex mark to save header width. -->
          <NimiqPayLogo v-if="isLanding" class="hidden sm:block h-7 w-auto" />
          <motion.span
            class="w-8 h-8 rounded-lg grid place-items-center overflow-hidden"
            :class="isLanding ? 'sm:hidden' : ''"
            aria-hidden="true"
            tabindex="-1"
            :while-hover="{ rotate: -8, scale: 1.08 }"
            :while-press="{ scale: 0.92 }"
            :transition="{ type: 'spring', stiffness: 380, damping: 18 }"
          >
            <img src="/header-mark.svg" alt="" class="w-full h-full block">
          </motion.span>
        </NuxtLink>
        <nav class="site-nav flex items-center gap-4 md:gap-7">
          <NuxtLink :to="$localePath('/miniapps')" prefetch-on="interaction" class="nav-link inline-flex focus-ring">
            {{ $t('nav.miniApps') }}
          </NuxtLink>
          <a href="https://nimiq.dev" target="_blank" rel="noopener" class="nav-link inline-flex max-sm:hidden focus-ring">
            {{ $t('nav.developers') }}
          </a>
          <a href="https://www.nimiq.com/blog/" target="_blank" rel="noopener" class="nav-link inline-flex max-sm:hidden focus-ring">
            {{ $t('nav.blog') }}
          </a>
        </nav>
      </div>
      <div class="flex items-center gap-2 shrink-0">
        <NuxtLink v-if="isLanding" to="#download" class="btn-quiet max-md:hidden focus-ring">
          {{ $t('nav.downloadApp') }}
        </NuxtLink>
        <NuxtLink v-else-if="showSubmit" :to="$localePath('/miniapps/submit')" class="btn-quiet max-sm:hidden max-md:px-3.5 focus-ring">
          {{ $t('nav.submitApp') }}
        </NuxtLink>
        <div data-still class="flex items-center gap-2">
          <ThemeSwitcher />
          <LanguageSwitcher />
          <DialogRoot v-model:open="menuOpen">
            <DialogTrigger class="icon-button sm:hidden focus-ring" :aria-label="$t('nav.menu')">
              <CatalogIcon name="menu" />
            </DialogTrigger>
            <DialogPortal>
              <DialogOverlay class="menu-overlay" />
              <DialogContent class="menu-sheet" :aria-describedby="undefined">
                <div class="mb-1 flex items-center justify-between">
                  <DialogTitle class="m-0 text-xl font-extrabold tracking-[-0.01em] text-[var(--heading-contrast)]">
                    {{ $t('nav.menu') }}
                  </DialogTitle>
                  <DialogClose class="icon-button focus-ring" :aria-label="$t('nav.closeMenu')">
                    <CatalogIcon name="close" />
                  </DialogClose>
                </div>
                <DialogClose as-child>
                  <a href="https://nimiq.dev" target="_blank" rel="noopener" class="menu-row focus-ring">
                    {{ $t('nav.developers') }}<CatalogIcon name="external" class="text-tertiary" />
                  </a>
                </DialogClose>
                <DialogClose as-child>
                  <a href="https://www.nimiq.com/blog/" target="_blank" rel="noopener" class="menu-row focus-ring">
                    {{ $t('nav.blog') }}<CatalogIcon name="external" class="text-tertiary" />
                  </a>
                </DialogClose>
                <DialogClose v-if="isLanding" as-child>
                  <NuxtLink to="#download" class="btn-quiet mt-5 focus-ring">
                    {{ $t('nav.downloadApp') }}
                  </NuxtLink>
                </DialogClose>
                <DialogClose v-else-if="showSubmit" as-child>
                  <NuxtLink :to="$localePath('/miniapps/submit')" class="btn-quiet mt-5 focus-ring">
                    {{ $t('nav.submitApp') }}
                  </NuxtLink>
                </DialogClose>
              </DialogContent>
            </DialogPortal>
          </DialogRoot>
        </div>
      </div>
    </header>
    <main class="clear-of-bars flex-1">
      <slot />
    </main>
    <footer class="site-footer">
      <p class="m-0">
        {{ $t('footer.source') }} <a href="https://github.com/nimiq/awesome" target="_blank" rel="noopener" class="footer-link focus-ring">nimiq/awesome</a>
      </p>
      <p class="m-0 flex flex-wrap items-center justify-center gap-x-6">
        <a href="https://nimiq.com" target="_blank" rel="noopener" class="footer-link focus-ring">nimiq.com</a>
        <a href="https://www.nimiq.com/nimiq-pay/" target="_blank" rel="noopener" class="footer-link focus-ring">{{ $t('footer.aboutPay') }}</a>
      </p>
    </footer>
  </div>
</template>

<style scoped>
.site-header {
  position: sticky;
  top: 0;
  z-index: 50;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  height: var(--site-header-height);
  padding: 0 var(--catalog-gutter);
  border-bottom: 1px solid var(--header-border);
  background: var(--header-bg);
  backdrop-filter: blur(24px);
  view-transition-name: site-header;
}

.site-nav {
  view-transition-name: site-nav;
}

.nav-link {
  position: relative;
  flex: none;
  align-items: center;
  min-height: 44px;
  border-radius: 6px;
  color: var(--text-secondary);
  font-size: 15px;
  font-weight: 700;
  text-decoration: none;
  white-space: nowrap;
  transition: color 0.2s ease-out;
}

.nav-link:hover,
.nav-link.router-link-active {
  color: var(--heading-contrast);
}

.nav-link::after {
  position: absolute;
  bottom: 4px;
  left: calc(50% - 11px);
  width: 22px;
  height: 3px;
  border-radius: 2px;
  background: var(--catalog-sky);
  content: '';
  transform: scaleX(0);
  transition: transform 0.25s cubic-bezier(0.2, 0, 0, 1);
}

.nav-link.router-link-active::after {
  transform: none;
}

.menu-overlay {
  position: fixed;
  inset: 0;
  z-index: 60;
  background: rgb(31 35 72 / 0.55);
}

.menu-sheet {
  position: fixed;
  inset: auto 0 0;
  z-index: 70;
  display: flex;
  flex-direction: column;
  padding: 20px 20px max(24px, env(safe-area-inset-bottom));
  border-radius: 28px 28px 0 0;
  background: var(--app-bg);
}

.menu-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 56px;
  border-bottom: 1px solid var(--border-subtle);
  color: var(--heading-contrast);
  font-size: 17px;
  font-weight: 700;
  text-decoration: none;
}

.site-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0 32px;
  padding: 16px var(--catalog-gutter) max(16px, env(safe-area-inset-bottom));
  border-top: 1px solid var(--border-subtle);
  color: var(--text-tertiary);
  font-size: 14px;
}

.footer-link {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  border-radius: 4px;
  color: var(--text-secondary);
  font-weight: 700;
  text-decoration: none;
}

.footer-link:hover {
  text-decoration: underline;
}

@media (min-width: 640px) {
  .site-header {
    gap: 12px;
  }

  .site-footer {
    justify-content: space-between;
  }
}

.menu-overlay[data-state='open'] { animation: menu-fade 0.25s ease-out; }
.menu-overlay[data-state='closed'] { animation: menu-fade-out 0.18s ease-in forwards; }
.menu-sheet[data-state='open'] { animation: menu-rise 0.36s cubic-bezier(0.16, 1, 0.3, 1); }
.menu-sheet[data-state='closed'] { animation: menu-sink 0.2s cubic-bezier(0.3, 0, 1, 1) forwards; }

@keyframes menu-fade {
  from { opacity: 0; }
}

@keyframes menu-fade-out {
  to { opacity: 0; }
}

@keyframes menu-rise {
  from { transform: translateY(100%); }
}

@keyframes menu-sink {
  to { transform: translateY(100%); }
}

@media (prefers-reduced-motion: reduce) {
  .menu-overlay[data-state],
  .menu-sheet[data-state] {
    animation-duration: 0.01ms;
  }

  .nav-link::after {
    transition: none;
  }
}
</style>
