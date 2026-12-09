import type { MiniApp } from '~~/server/utils/miniapps'
import type { CompetitionIndex } from './competitionCatalog'

export type DirectoryApp = CompetitionIndex['apps'][number] & { featured?: boolean }

export function mergeDirectoryApps(listed: MiniApp[], competition: CompetitionIndex['apps']): DirectoryApp[] {
  const apps = new Map<string, DirectoryApp>(competition.map(app => [app.id, app]))
  for (const app of listed) {
    const id = `${app.type}/${app.slug}`
    const entry = apps.get(id)
    apps.set(id, {
      ...app,
      id,
      logo: app.logo || entry?.logo || '',
      availability: 'listed',
      cycles: entry?.cycles ?? [],
    })
  }
  return [...apps.values()]
}
