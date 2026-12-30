const STORAGE_KEY = 'nimpay-miniapp-searches'
const LIMIT = 6

export function useRecentSearches() {
  const searches = shallowRef<string[]>([])

  onMounted(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
      if (Array.isArray(saved))
        searches.value = saved.filter(item => typeof item === 'string').slice(0, LIMIT)
    }
    catch {
      searches.value = []
    }
  })

  function save(next: string[]) {
    searches.value = next
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    }
    catch {
      // Private browsing can refuse storage; the list still works for this visit.
    }
  }

  function remember(term: string) {
    const value = term.trim()
    if (value)
      save([value, ...searches.value.filter(item => item.toLowerCase() !== value.toLowerCase())].slice(0, LIMIT))
  }

  return { searches, remember, clear: () => save([]) }
}
