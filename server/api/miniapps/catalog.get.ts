import type { CompetitionCatalogApp } from '~~/utils/competitionCatalog'
import type { MiniApp } from '../../utils/miniapps'
import { findCompetitionApp } from '~~/utils/competitionCatalog'
import { buildMiniAppCatalog, buildMiniAppListing } from '~~/utils/miniAppCatalog'
import { loadCompetitionCatalog } from '../../utils/competition-catalog'
import { loadMiniAppStats } from '../../utils/mini-app-stats'
import { fetchMiniApps } from '../../utils/miniapps'

function asListed(app: MiniApp): CompetitionCatalogApp {
  return { ...app, id: `${app.type}/${app.slug}`, availability: 'listed', submissions: [] }
}

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const [feed, stats, listed] = await Promise.all([
    loadCompetitionCatalog(config.miniAppCatalogUrl),
    loadMiniAppStats(config.miniAppStatsUrl),
    fetchMiniApps().catch(() => []),
  ])

  const known = new Set(feed?.apps.map(app => app.id))
  const apps = [...feed?.apps ?? [], ...listed.map(asListed).filter(app => !known.has(app.id))]
  const catalog = buildMiniAppCatalog({ apps, collections: feed?.collections }, stats, { generatedAt: Date.now(), partial: !feed })

  const { id } = getQuery(event)
  if (typeof id !== 'string')
    return catalog

  const app = findCompetitionApp(apps, id)
  if (!app)
    throw createError({ statusCode: 404, statusMessage: 'Mini app not found' })
  return buildMiniAppListing(app, catalog)
})
