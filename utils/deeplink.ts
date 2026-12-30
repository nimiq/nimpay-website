export const APP_STORE_URL = 'https://apps.apple.com/app/nimiq-pay/id6471844738'
export const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.nimiq.pay'
export const IOS_APP_ID = '6471844738'
export const APP_PACKAGE_NAME = 'com.nimiq.pay'
// If the custom scheme dispatch did not launch the app after the page has had
// focus for this long, the tab is still visible and we redirect to the App
// Store as a fallback.
export const IOS_STORE_FALLBACK_MS = 5000

/**
 * Same-origin Universal Links / App Links are not honoured by Safari or Chrome
 * (anti-loop). On Android we use Chrome's intent:// scheme — it bypasses the
 * same-origin block and provides a built-in store fallback via
 * `S.browser_fallback_url`.
 *
 * `host` defaults to the current origin so non-production deploys build an
 * intent that resolves against the same host as the page.
 */
export function buildAndroidIntentUrl(openPath: string, host?: string): string {
  const resolvedHost = host ?? (typeof window !== 'undefined' ? window.location.host : 'nimpay.app')
  // Intent.parseUri takes the data up to the last `#` and parses `;` separators
  // only after `#Intent;`, so the embedded link keeps its own `;` and fragment.
  return `intent://${resolvedHost}${openPath}#Intent;scheme=https;package=${APP_PACKAGE_NAME};S.browser_fallback_url=${encodeURIComponent(PLAY_STORE_URL)};end`
}

/**
 * iOS Safari ignores same-origin Universal Links but always honours registered
 * custom schemes. The app registers `nimiqpay://miniapp?url=…` and handles it
 * via the same launch path as the https Universal Link.
 */
export function buildIosCustomSchemeUrl(targetMiniAppUrl: string): string {
  return `nimiqpay://miniapp?url=${encodeURIComponent(targetMiniAppUrl)}`
}

let stopActiveIosStoreFallback: (() => void) | undefined

// iOS custom schemes fail silently when the app is not installed. Poll while
// the page remains visible and cancel permanently once the app backgrounds it.
// Safari's "Open in …?" prompt blurs the page without hiding it, so only time
// with focus counts towards the fallback.
export function openIosCustomSchemeWithStoreFallback(targetMiniAppUrl: string): () => void {
  stopActiveIosStoreFallback?.()
  let focusedMs = 0
  let lastTickAt = Date.now()
  const abortFallbackListeners = new AbortController()

  const fallbackInterval = window.setInterval(() => {
    if (document.hidden) {
      stopFallback()
      return
    }
    const now = Date.now()
    if (document.hasFocus()) focusedMs += now - lastTickAt
    lastTickAt = now
    if (focusedMs >= IOS_STORE_FALLBACK_MS) {
      stopFallback()
      window.location.href = APP_STORE_URL
    }
  }, 250)

  function stopFallback() {
    window.clearInterval(fallbackInterval)
    abortFallbackListeners.abort()
  }
  stopActiveIosStoreFallback = stopFallback

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopFallback()
  }, { signal: abortFallbackListeners.signal })
  window.addEventListener('pagehide', stopFallback, { once: true, signal: abortFallbackListeners.signal })
  window.location.href = buildIosCustomSchemeUrl(targetMiniAppUrl)
  return stopFallback
}

export function detectMobilePlatform(): 'ios' | 'android' | null {
  if (typeof navigator === 'undefined') return null
  const ua = navigator.userAgent
  if (/Android/i.test(ua)) return 'android'
  if (/iPad|iPhone|iPod/i.test(ua)) return 'ios'
  // iPadOS 13+ defaults to a desktop UA (`Macintosh`) but exposes touch points.
  if (/Macintosh/i.test(ua) && typeof navigator.maxTouchPoints === 'number' && navigator.maxTouchPoints > 1) {
    return 'ios'
  }
  return null
}

export function normalizeHost(host: string): string {
  return host.toLowerCase().replace(/^www\./, '')
}

export function hostOf(url: string): string | null {
  try { return normalizeHost(new URL(url).host) }
  catch { return null }
}

export function isWithinSite(url: string, siteUrl: string): boolean {
  const root = new URL(siteUrl).pathname.replace(/\/$/, '')
  return hostOf(url) === hostOf(siteUrl) && `${new URL(url).pathname}/`.startsWith(`${root}/`)
}

/** Builds the pretty `/miniapps/open/{host}[/path][?qs][#hash]` path for a mini-app URL. */
export function buildOpenPath(targetUrl: string): string {
  const u = new URL(targetUrl)
  const path = u.pathname === '/' ? '' : u.pathname
  return `/miniapps/open/${u.host}${path}${u.search}${u.hash}`
}

export function getFaviconUrl(url: string, size = 128): string {
  try {
    const { origin } = new URL(url)
    return `https://t2.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&drop_404_icon=true&url=${origin}&size=${size}`
  }
  catch {
    return ''
  }
}

export function parseOpenPath(raw: string | string[] | undefined): { host: string, path: string, full: string } | null {
  if (!raw) return null
  const segments = Array.isArray(raw) ? raw : [raw]
  const joined = segments.join('/').replace(/^\/+/, '')
  if (!joined) return null
  const cleaned = joined.replace(/^https?:\/\//i, '')
  const slashIdx = cleaned.indexOf('/')
  const host = slashIdx === -1 ? cleaned : cleaned.slice(0, slashIdx)
  const path = slashIdx === -1 ? '' : cleaned.slice(slashIdx)
  if (!host || !/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(host)) return null
  return { host: normalizeHost(host), path, full: `https://${host}${path}` }
}
