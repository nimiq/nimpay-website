import { canAnimateViews, isNewView, markViewEntering, markViewTransition, replayClick } from '~/utils/viewTransition'

const SCROLLED_PAST_HERO_PX = 300

// Nuxt animates path changes only. This marks those with their direction and also
// animates query changes that open another view on the same page.
export default defineNuxtPlugin((nuxtApp) => {
  const router = useRouter()
  const { $i18n } = useNuxtApp()

  router.afterEach((_to, _from, failure) => {
    if (!failure)
      $i18n.finalizePendingLocaleChange()
  })

  if (!('startViewTransition' in document))
    return

  const getRouteBaseName = useRouteBaseName()
  const { selected } = useMiniAppViewTransition()
  const historyPosition = () => Number(window.history.state?.position ?? 0)

  let position = historyPosition()
  let hasNativeTransition = false
  let isLanguageChange = false
  let finishUpdate: (() => void) | undefined

  // vue-router applies the scroll position one tick after the view has rendered.
  function finishView() {
    const finish = finishUpdate
    finishUpdate = undefined
    if (finish)
      nextTick(() => setTimeout(finish))
  }

  function track(transition: ViewTransition) {
    const isBack = historyPosition() < position
    const deselect = () => { selected.value = null }
    if (isBack && window.scrollY > SCROLLED_PAST_HERO_PX)
      deselect()
    if (isBack)
      transition.finished.then(deselect, deselect)
    markViewTransition(transition, isLanguageChange ? 'swap' : isBack ? 'back' : 'forward')
  }

  window.addEventListener('click', replayClick)
  window.addEventListener('popstate', (event) => { hasNativeTransition = event.hasUAVisualTransition })
  nuxtApp.hook('page:view-transition:start', track)

  router.beforeEach((to, from) => {
    isLanguageChange = to.name !== from.name && getRouteBaseName(to) === getRouteBaseName(from)
  })

  router.beforeResolve(async (to, from) => {
    if (!isNewView(to, from) || !canAnimateViews())
      return
    // The router reacts to popstate before the listener above does.
    await new Promise(resolve => setTimeout(resolve))
    if (hasNativeTransition)
      return
    await new Promise<void>((showNewView) => {
      track(document.startViewTransition(() => new Promise<void>((resolve) => {
        finishUpdate = resolve
        showNewView()
      })))
    })
  })

  router.afterEach((to) => {
    const isBack = historyPosition() < position
    const isSelected = selected.value && to.path.includes(`/${selected.value.id}`)
    if (!isBack && !isSelected)
      selected.value = null
    position = historyPosition()
    hasNativeTransition = false
    markViewEntering()
    finishView()
  })
  router.onError(finishView)
})
