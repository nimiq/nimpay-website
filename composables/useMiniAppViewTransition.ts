export type MiniAppSurface = 'row' | 'featured'
export type MiniAppVtElement = 'logo' | 'name'

// Shared-element view transitions: `view-transition-name` must be unique per
// page, so the static pair names (miniapp-logo / miniapp-name) are applied to
// exactly one element, chosen by which link the user clicked.
export function useMiniAppViewTransition() {
  const selected = useState<{ id: string, surface: MiniAppSurface } | null>('miniapp-vt-selected', () => null)

  function select(id: string, surface: MiniAppSurface) {
    selected.value = { id, surface }
  }

  // List elements: named only when this exact element was clicked
  function vtStyle(id: string, surface: MiniAppSurface, el: MiniAppVtElement) {
    const isActive = selected.value?.id === id && selected.value.surface === surface
    return isActive ? { viewTransitionName: `miniapp-${el}` } : undefined
  }

  // Detail header: named unless another app was just selected
  function vtDetailStyle(id: string, el: MiniAppVtElement) {
    const isActive = selected.value === null || selected.value.id === id
    return isActive ? { viewTransitionName: `miniapp-${el}` } : undefined
  }

  return { select, vtStyle, vtDetailStyle }
}
