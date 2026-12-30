import type { MiniAppCategory } from './miniApps'
import { z } from 'zod'

const webUrl = z.url({ protocol: /^https?$/ })
const mediaUrl = z.url({ protocol: /^https$/ })

const award = z.object({
  title: z.string(),
  announcement: webUrl,
})

const submission = z.object({
  id: z.string(),
  cycle: z.string(),
  login: z.string(),
  name: z.string(),
  tagline: z.string(),
  category: z.string(),
  description: z.string(),
  icon: mediaUrl.nullable(),
  thumbnail: mediaUrl.nullable(),
  screenshots: z.array(mediaUrl),
  source: webUrl.nullable(),
  video: webUrl.nullable(),
  teamName: z.string().nullish(),
  teamMembers: z.array(z.string()),
  xAccount: z.string().regex(/^\w{1,15}$/).nullish().catch(null),
  submittedAt: z.iso.datetime().nullish().catch(null),
  award: award.optional(),
})

const app = z.object({
  id: z.string().regex(/^(?:[a-z0-9-]+\/){1,2}[a-z0-9-]+$/),
  name: z.string(),
  url: z.string(),
  slug: z.string(),
  type: z.enum(['nimiq', 'evm']).nullable(),
  category: z.custom<MiniAppCategory>(value => typeof value === 'string').nullable(),
  description: z.string(),
  logo: z.string(),
  source: webUrl.nullable(),
  developer: z.string().nullable(),
  featured: z.boolean().optional().catch(false),
  availability: z.enum(['listed', 'reachable', 'unavailable', 'unconfirmed']),
  media: z.object({
    description: z.string().optional(),
    cover: mediaUrl.optional(),
    wide: mediaUrl.optional(),
    screenshots: z.array(mediaUrl).optional(),
  }).optional(),
  submissions: z.array(submission),
}).refine(app => app.availability !== 'reachable' || mediaUrl.safeParse(app.url).success)

const collection = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  apps: z.array(z.string()),
})

export const competitionCatalogSchema = z.object({
  version: z.literal(1),
  apps: z.array(app),
  collections: z.array(collection).catch([]),
})

export type CompetitionCatalog = z.infer<typeof competitionCatalogSchema>
export type CompetitionCatalogApp = z.infer<typeof app>
export type CompetitionSubmission = z.infer<typeof submission>
export type CompetitionIndex = ReturnType<typeof competitionIndex>

export function findCompetitionApp(apps: CompetitionCatalogApp[], id: string) {
  return apps.find(app => app.id === id || app.submissions.some(submission => submission.id === id))
}

export interface CompetitionEntry {
  id: string
  appId: string
  name: string
  category: string
  logo: string
  award?: { title: string, art: string }
}

export function competitionIndex(apps: CompetitionCatalogApp[]) {
  const cycles = new Map<string, CompetitionEntry[]>()
  for (const app of apps) {
    for (const { id, cycle, name, category, icon, thumbnail, award } of app.submissions) {
      const entries = cycles.get(cycle) ?? []
      const logo = icon ?? app.logo
      entries.push({ id, appId: app.id, name, category, logo, award: award && { title: award.title, art: app.media?.wide ?? thumbnail ?? logo } })
      cycles.set(cycle, entries)
    }
  }

  return {
    cycles: [...cycles].map(([cycle, entries]) => ({
      cycle,
      entries: entries.sort((a, b) => Number(!!b.award) - Number(!!a.award) || a.name.localeCompare(b.name, 'en')),
    })).sort((a, b) => Number(b.cycle.slice(5)) - Number(a.cycle.slice(5))),
  }
}
