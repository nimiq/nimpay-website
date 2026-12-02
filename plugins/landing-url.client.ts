// Nuxt's router replaces the address during hydration with vue-router's
// re-encoded query and hash, so keep the URL the visitor opened.
export default defineNuxtPlugin(() => ({
  provide: { landingUrl: new URL(location.href) },
}))
