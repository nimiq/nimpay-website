import type { ShallowRef } from 'vue'

export function useBehindHeader(target: Readonly<ShallowRef<HTMLElement | null>>, inset: number) {
  const isBehind = shallowRef(false)

  watch(target, (element, _previous, onCleanup) => {
    isBehind.value = false
    if (!element)
      return
    const headerHeight = Number.parseFloat(getComputedStyle(element).getPropertyValue('--site-header-height'))
    const observer = new IntersectionObserver((entries) => { isBehind.value = !entries.at(-1)!.isIntersecting }, { rootMargin: `-${headerHeight + inset}px 0px 0px 0px` })
    observer.observe(element)
    onCleanup(() => observer.disconnect())
  }, { flush: 'post' })

  return isBehind
}
