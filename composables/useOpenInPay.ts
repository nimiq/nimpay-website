import type { MaybeRefOrGetter } from 'vue'
import { buildAndroidIntentUrl, buildOpenPath, detectMobilePlatform, openIosCustomSchemeWithStoreFallback } from '~~/utils/deeplink'

export function useOpenInPay(url: MaybeRefOrGetter<string>, deeplink: MaybeRefOrGetter<string> = () => buildOpenPath(toValue(url))) {
  const { locale, defaultLocale } = useI18n()
  // localePath re-parses the deeplink: `?flag` becomes `?flag=`, `%20` becomes `+` and `%23` becomes `#`.
  const href = computed(() => locale.value === defaultLocale ? toValue(deeplink) : `/${locale.value}${toValue(deeplink)}`)

  let stopIosStoreFallback: (() => void) | undefined

  // Same-origin Universal Links / App Links are blocked by Safari and Chrome.
  // Re-dispatch via platform-specific schemes that bypass the block.
  function open(event: MouseEvent) {
    // Allow modifier/middle clicks to keep their default behavior (new tab etc.).
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const platform = detectMobilePlatform()
    if (!platform) return
    event.preventDefault()
    if (platform === 'android') {
      window.location.href = buildAndroidIntentUrl(toValue(deeplink))
      return
    }
    stopIosStoreFallback = openIosCustomSchemeWithStoreFallback(toValue(url))
  }

  onBeforeUnmount(() => stopIosStoreFallback?.())

  return { href, open }
}
