import type { RouteLocationNormalized } from 'vue-router'

export type TransitionKind = 'forward' | 'back' | 'theme' | 'swap'

const STILL_CONTROLS = ':is(a, button):is([data-still], [data-still] *)'

export function isNewView(to: RouteLocationNormalized, from: RouteLocationNormalized) {
  const { scrollToTop } = to.meta
  return to.path === from.path && typeof scrollToTop === 'function' && scrollToTop(to, from)
}

export function canAnimateViews() {
  return 'startViewTransition' in document && !matchMedia('(prefers-reduced-motion: reduce)').matches
}

let current: ViewTransition | undefined
let visible: ViewTransition | undefined
let placesBefore = new WeakMap<Element, DOMRect>()

export function markViewTransition(transition: ViewTransition, kind: TransitionKind) {
  const { dataset } = document.documentElement
  current = transition
  placesBefore = new WeakMap(Array.from(document.querySelectorAll(STILL_CONTROLS), control => [control, control.getBoundingClientRect()]))
  dataset.transition = kind
  delete dataset.entering
  transition.ready.then(() => { visible = transition }, () => {})
  const finish = () => {
    if (visible === transition)
      visible = undefined
    if (current !== transition)
      return
    current = undefined
    delete dataset.transition
    delete dataset.entering
  }
  transition.finished.then(finish, finish)
}

export function markViewEntering() {
  if (current)
    document.documentElement.dataset.entering = ''
}

export function changeView(kind: TransitionKind, update: () => unknown) {
  if (!canAnimateViews()) {
    update()
    return
  }
  const transition = document.startViewTransition(async () => {
    await update()
    await nextTick()
  })
  markViewTransition(transition, kind)
  return transition
}

// Browsers send every click to <html> while a view transition plays, and content may
// have moved under the pointer. Only controls that stay in place get the click again.
export async function replayClick(event: MouseEvent) {
  const isRepeated = event.detail > 1
  if (!visible || isRepeated || event.target !== document.documentElement)
    return
  const transition = visible
  transition.skipTransition()
  await transition.finished
  const target = document.elementFromPoint(event.clientX, event.clientY)
  const control = target?.closest(STILL_CONTROLS)
  if (!control)
    return
  const before = placesBefore.get(control)
  const now = control.getBoundingClientRect()
  if (!before || (before.x === now.x && before.y === now.y))
    target!.dispatchEvent(new MouseEvent('click', event))
}
