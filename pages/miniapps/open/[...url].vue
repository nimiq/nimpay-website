<script setup lang="ts">
import type { SiteMetadata } from '~~/server/utils/site-metadata'
import { findByHost } from '~~/server/utils/miniapps'
import { IOS_APP_ID, parseOpenPath } from '~~/utils/deeplink'

const route = useRoute()
const { t, locale } = useI18n()
const { data: apps, error: appsError } = await useMiniApps()

const parsed = parseOpenPath(route.params.url as string | string[] | undefined)

if (!parsed) {
  throw createError({ statusCode: 404, statusMessage: 'Invalid open URL', fatal: true })
}

if (appsError.value) {
  throw createError({ statusCode: 503, statusMessage: 'Mini app directory unavailable', fatal: true })
}

const listedApp = computed(() => findByHost(apps.value, parsed.host))

const { data: siteMetadata } = await useAsyncData(
  `site-metadata:${parsed.full}`,
  () => listedApp.value
    ? Promise.resolve(null)
    : $fetch<SiteMetadata | null>('/api/site-metadata', { query: { url: parsed.full } }).catch(() => null),
)

const app = computed(() => listedApp.value ?? {
  name: parsed.host,
  description: siteMetadata.value?.description ?? '',
  logo: siteMetadata.value?.icon ?? '',
  url: parsed.full,
})

const siteName = computed(() => listedApp.value ? '' : siteMetadata.value?.name ?? '')
const seoDescription = computed(() => listedApp.value?.description ?? t('open.unlisted'))

useSeoMeta({
  title: () => `${t('open.title', { name: app.value.name })} · Nimiq Pay`,
  description: () => seoDescription.value,
  ogTitle: () => app.value.name,
  ogDescription: () => clampDescription(seoDescription.value),
  robots: 'noindex',
})

if (import.meta.prerender && listedApp.value) {
  const { name, description, developer, logo, url, type, slug } = listedApp.value
  // The bare deeplink is prerendered (see nuxt.config nitro hook). Render the
  // app's card here, sharing the detail page's render via the same cacheKey.
  defineOgImage('OgMiniApp', {
    title: name,
    description,
    developer: developer ?? undefined,
    logo,
    url,
    type,
  }, {
    cacheKey: `miniapp-${type}-${slug}`,
  })
}
else {
  // Runtime query / sub-path variants can't render under zeroRuntime; use the
  // static brand image so the card never 404s.
  useSeoMeta({ ogImage: '/og-default.png' })
}

// Smart App Banner on iOS Safari — `app-argument` is delivered to the app via
// appUrlOpen and resolved by the existing https branch in src/lib/deep-link.ts,
// which only accepts `/miniapps/open/…`: strip the locale prefix. Keep the raw
// path and search: vue-router decodes `%23` in params and parses `?flag` as null.
// The Open in Nimiq Pay button hands the app the same raw link.
const requestUrl = useRequestURL()
// The deeplink must use the public origin. At runtime requestUrl.origin already
// is the real host; at prerender it's localhost, so use the canonical site URL.
const { url: siteUrl } = useSiteConfig()
const origin = import.meta.prerender ? siteUrl.replace(/\/$/, '') : requestUrl.origin
const openPath = requestUrl.pathname.replace(new RegExp(`^/${locale.value}(?=/)`, 'i'), '').replace(/^\/miniapps\/open\//i, '/miniapps/open/')
const appArgument = `${origin}${openPath}${requestUrl.search}`
// Workers Assets serve a prerendered page for any query, and the hash never
// reaches the server. Vue hydration keeps a mismatched server href, so start
// from the server's value and switch to the URL the visitor opened after mount.
const linkSuffix = useState('open-link-suffix', () => requestUrl.search)
const { $landingUrl, isHydrating } = useNuxtApp()
onMounted(() => {
  const { search, hash } = isHydrating ? $landingUrl : location
  linkSuffix.value = `${search}${hash}`
})
const deeplinkPath = computed(() => `${openPath}${linkSuffix.value}`)
const fullUrl = computed(() => `${parsed.full}${linkSuffix.value}`)
useHead({
  meta: [
    { name: 'apple-itunes-app', content: () => `app-id=${IOS_APP_ID}, app-argument=${appArgument}` },
  ],
})

definePageMeta({ robots: false })
</script>

<template>
  <article class="open">
    <PageHero :title="t('open.heading', { name: app.name })" centered>
      <template #mark>
        <p class="badge">
          {{ t('open.invite') }}
        </p>
        <div class="logo">
          <div v-for="ring in 2" :key="ring" class="ring" />
          <MiniAppLogo :logo="app.logo" :url="app.url" :name="app.name" class="relative h-24 w-24 rounded-3xl bg-white lg:h-28 lg:w-28" />
        </div>
      </template>
      <p v-if="siteName && siteName.toLowerCase() !== parsed.host" class="m-0 max-w-[24ch] text-xl font-bold text-white [overflow-wrap:anywhere]">
        {{ siteName }}
      </p>
      <p v-if="app.description" class="m-0 max-w-[46ch] text-base leading-normal text-white/85 lg:text-xl">
        {{ app.description }}
      </p>
      <p v-if="!listedApp" class="m-0 max-w-[46ch] text-sm leading-normal text-white/75">
        {{ t('open.unlisted') }}
      </p>
    </PageHero>
    <PageSheet class="actions">
      <OpenInPayCTA :deeplink="deeplinkPath" :fallback-url="fullUrl" class="mx-auto w-full max-w-[440px]" />
    </PageSheet>
  </article>
</template>

<style scoped>
.open {
  display: flex;
  min-height: calc(100svh - var(--site-header-height));
  flex-direction: column;
}

.open > :first-child {
  flex: 1;
  justify-content: center;
}

.open > .actions {
  min-height: 0;
}

.badge {
  margin: 0;
  padding: 5px 10px;
  border-radius: 999px;
  background: var(--catalog-sky-gradient);
  color: #ffffff;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.logo {
  position: relative;
  margin: 18px 0 10px;
}

.ring {
  position: absolute;
  inset: 0;
  border: 2px solid rgb(255 255 255 / 0.5);
  border-radius: 24px;
  opacity: 0;
}

@media (prefers-reduced-motion: no-preference) {
  .ring {
    animation: ring 2.2s cubic-bezier(0.2, 0, 0, 1) 0.4s 3;
  }

  .ring + .ring {
    animation-delay: 0.8s;
  }
}

@keyframes ring {
  from { opacity: 0.8; }
  to { opacity: 0; transform: scale(1.7); }
}
</style>
