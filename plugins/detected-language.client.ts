// `/` is prerendered in the default language, and Vue keeps those attributes while it
// hydrates. The visitor's own language can only be shown after that.
export default defineNuxtPlugin((nuxtApp) => {
  if (window.location.pathname !== '/')
    return

  const { hooks } = nuxtApp

  hooks.hookOnce('app:beforeMount', async () => {
    const { $i18n, $localePath, $router } = useNuxtApp()
    const { defaultLocale } = $i18n
    const detected = $i18n.locale.value
    if (detected === defaultLocale)
      return

    await $i18n.loadLocaleMessages(defaultLocale)
    $i18n.locale.value = defaultLocale

    // Nuxt puts the opened address back after hydration to restore its query and hash.
    const stopKeepingLanguage = $router.beforeEach(({ path, query, hash }) => {
      if (path === '/')
        return { path: $localePath('/', detected), query, hash, replace: true }
    })
    hooks.hookOnce('app:suspense:resolve', () => {
      stopKeepingLanguage()
      $i18n.locale.value = detected
    })
  })
})
