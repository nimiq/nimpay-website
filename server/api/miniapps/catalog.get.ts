import { competitionIndex, findCompetitionApp } from '~~/utils/competitionCatalog'
import { loadCompetitionCatalog } from '../../utils/competition-catalog'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig(event)
  const data = await loadCompetitionCatalog(config.miniAppCatalogUrl)
  const { id } = getQuery(event)
  if (typeof id === 'string')
    return { app: data ? findCompetitionApp(data.apps, id) ?? null : null }
  return competitionIndex(data?.apps ?? [])
})
