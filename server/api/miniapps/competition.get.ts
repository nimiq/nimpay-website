import { competitionIndex } from '~~/utils/competitionCatalog'
import { loadCompetitionCatalog } from '../../utils/competition-catalog'

export default defineEventHandler(async (event) => {
  const data = await loadCompetitionCatalog(useRuntimeConfig(event).miniAppCatalogUrl)
  return competitionIndex(data?.apps ?? [])
})
