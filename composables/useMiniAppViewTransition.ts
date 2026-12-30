export type MiniAppSurface = 'hero' | 'rank' | 'wide' | 'cover' | 'row' | 'related' | 'winner' | 'detail'
export type MiniAppVtElement = 'art' | 'logo' | 'name'

// Shared-element view transitions: `view-transition-name` must be unique per
// page, so only the card that was clicked and the page it opens carry a name.
export function useMiniAppViewTransition() {
  const selected = useState<{ id: string, surface: MiniAppSurface } | null>('miniapp-vt-selected', () => null)
  const nameOf = (el: MiniAppVtElement) => ({ viewTransitionName: `miniapp-${el}` })

  function select(id: string, surface: MiniAppSurface) {
    selected.value = { id, surface }
  }

  function vtStyle(id: string, surface: MiniAppSurface, el: MiniAppVtElement) {
    return selected.value?.id === id && selected.value.surface === surface ? nameOf(el) : undefined
  }

  function vtDetailStyle(id: string, el: MiniAppVtElement) {
    return selected.value?.id === id ? nameOf(el) : undefined
  }

  return { selected, select, vtStyle, vtDetailStyle }
}
