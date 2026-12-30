import type { CatalogApp } from '~/utils/miniAppCatalog'

export function useMiniAppKind() {
  const { t } = useI18n()
  return ({ group, category }: Pick<CatalogApp, 'group' | 'category'>) =>
    [t(`catalog.groups.${group}`), category && t(`categories.${category}`)].filter(Boolean).join(' · ')
}
