import type { RouterConfig } from '@nuxt/schema'
import { START_LOCATION } from 'vue-router'
import { isNewView } from '~/utils/viewTransition'

export default {
  async scrollBehavior(to, from, savedPosition) {
    const isSamePath = to.path === from.path
    if (!isSamePath && from.matched.length) {
      const { hooks } = useNuxtApp()
      await new Promise<void>(resolve => hooks.hookOnce('page:loading:end', () => resolve()))
    }

    if (savedPosition)
      return savedPosition

    if (to.hash) {
      const el = document.getElementById(to.hash.slice(1))
      if (!el)
        return false
      const isStill = matchMedia('(prefers-reduced-motion: reduce)').matches
      return { el, top: Number.parseFloat(getComputedStyle(el).scrollMarginTop), behavior: isStill ? 'auto' : 'smooth' }
    }

    const isPageLoad = from === START_LOCATION
    const isReplaced = window.history.state?.replaced
    const staysInPlace = isPageLoad || (isSamePath && (isReplaced || !isNewView(to, from)))
    return staysInPlace ? false : { left: 0, top: 0 }
  },
} satisfies RouterConfig
