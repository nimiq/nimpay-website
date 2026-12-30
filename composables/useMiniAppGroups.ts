import type { MiniAppGroup } from '~/utils/miniAppCatalog'
import { MINI_APP_GROUPS } from '~/utils/miniAppCatalog'

export function useMiniAppGroups() {
  const { t } = useI18n()
  const groupLabel = (group: MiniAppGroup) => t(group === 'other' ? 'catalog.otherTab' : `catalog.groups.${group}`)
  const groupOptions = computed(() => [
    { value: null, label: t('catalog.all') },
    ...MINI_APP_GROUPS.map(value => ({ value, label: groupLabel(value) })),
  ])
  return { groupLabel, groupOptions }
}
