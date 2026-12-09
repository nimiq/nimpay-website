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
  availability: z.enum(['listed', 'reachable', 'unavailable', 'unconfirmed']),
  media: z.object({
    description: z.string().optional(),
    cover: mediaUrl.optional(),
    wide: mediaUrl.optional(),
    screenshots: z.array(mediaUrl).optional(),
  }).optional(),
  submissions: z.array(submission),
}).refine(app => app.availability !== 'reachable' || mediaUrl.safeParse(app.url).success)

export const competitionCatalogSchema = z.object({
  version: z.literal(1),
  apps: z.array(app),
})

export type CompetitionCatalog = z.infer<typeof competitionCatalogSchema>
export type CompetitionCatalogApp = z.infer<typeof app>
export type CompetitionSubmission = z.infer<typeof submission>
export type CompetitionIndex = ReturnType<typeof competitionIndex>

export function findCompetitionApp(apps: CompetitionCatalogApp[], id: string) {
  return apps.find(app => app.id === id || app.submissions.some(submission => submission.id === id))
}

export function competitionIndex(apps: CompetitionCatalogApp[]) {
  const entries = apps.map(({ id, type, category, name, url, logo, description, developer, availability, submissions }) => ({
    id,
    type,
    category,
    name,
    url,
    logo: logo || submissions.find(submission => submission.icon)?.icon || '',
    description,
    developer,
    availability,
    cycles: [...new Set(submissions.map(submission => submission.cycle))],
  }))

  return {
    apps: entries,
    cycles: [...new Set(entries.flatMap(app => app.cycles))]
      .sort((a, b) => Number(b.slice(5)) - Number(a.slice(5))),
  }
}
