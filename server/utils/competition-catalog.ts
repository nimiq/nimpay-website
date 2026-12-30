import { competitionCatalogSchema } from '~~/utils/competitionCatalog'
import { snapshotLoader } from './snapshot-loader'

export const loadCompetitionCatalog = snapshotLoader(body => competitionCatalogSchema.parse(body), 6000)
