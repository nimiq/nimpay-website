import type { CompetitionCatalogApp } from './competitionCatalog'
import type { MiniAppCategory, MiniAppType } from './miniApps'

export const MINI_APP_GROUPS = ['pay', 'save', 'earn', 'other'] as const
export type MiniAppGroup = (typeof MINI_APP_GROUPS)[number]

export const CATALOG_SORTS = ['featured', 'trending', 'opens', 'new', 'saves', 'name'] as const
export type CatalogSort = (typeof CATALOG_SORTS)[number]

export interface MiniAppStats {
  uniqueOpens: number
  opens: number
  saves: number
}

export interface CatalogApp extends MiniAppStats {
  id: string
  name: string
  url: string
  logo: string
  art: string
  tagline: string
  description: string
  developer: string | null
  type: MiniAppType | null
  category: MiniAppCategory | null
  group: MiniAppGroup
  featured: boolean
  awardCycle: number
  submittedAt: number
}

export interface CatalogCollection {
  id: string
  title: string
  description: string
  apps: string[]
}

export interface MiniAppCatalog {
  generatedAt: number
  partial: boolean
  apps: CatalogApp[]
  collections: CatalogCollection[]
}

export interface MiniAppListing {
  generatedAt: number
  partial: boolean
  app: CatalogApp
  isLaunchable: boolean
  isListed: boolean
  about: string
  screenshots: string[]
  developer: string | null
  team: string | null
  xAccount: string | null
  source: string | null
  demo: string | null
  awards: { title: string, cycle: string, announcement: string }[]
  related: CatalogApp[]
}

export interface CategoryMatch {
  group: MiniAppGroup
  category: MiniAppCategory
  count: number
}

const WEEK_MS = 7 * 86_400_000
const MIN_TRENDING_APPS = 3
const TRENDING_LIMIT = 50
const RAIL_LIMIT = 10
const HERO_LIMIT = 5
const RECENT_LIMIT = 12
const POPULAR_LIMIT = 8
const RELATED_LIMIT = 6
const SORT_FIELDS = { trending: 'uniqueOpens', opens: 'opens', new: 'submittedAt', saves: 'saves' } as const

function isGroup(value: string): value is MiniAppGroup {
  return (MINI_APP_GROUPS as readonly string[]).includes(value)
}

export function groupFor({ id, category, submissions }: Pick<CompetitionCatalogApp, 'id' | 'category' | 'submissions'>): MiniAppGroup {
  if (category === 'Games')
    return 'other'
  if (id === 'nimiq/swapspace')
    return 'save'
  const entered = submissions[0]?.category.toLowerCase() ?? ''
  if (entered !== 'other' && isGroup(entered))
    return entered
  if (category === 'Shopping & deals')
    return 'pay'
  return category === 'Earning' ? 'earn' : 'other'
}

export function artworkFor({ media, submissions, logo }: Pick<CompetitionCatalogApp, 'media' | 'submissions' | 'logo'>): string {
  const [latest] = submissions
  return media?.wide ?? media?.cover ?? latest?.thumbnail ?? latest?.screenshots[0] ?? logo
}

function isBrowsable({ availability, type, url }: CompetitionCatalogApp) {
  return (availability === 'reachable' || (availability === 'listed' && type !== null)) && url.startsWith('https://') && URL.canParse(url)
}

export function toCatalogApp(app: CompetitionCatalogApp, stats?: MiniAppStats): CatalogApp {
  const { id, name, url, logo, description, developer, type, category, submissions } = app
  const submitted = submissions.map(entry => Date.parse(entry.submittedAt ?? '')).filter(Number.isFinite)
  const awarded = submissions.filter(entry => entry.award).map(entry => Number(entry.cycle.slice(5)))
  return {
    id,
    name,
    url,
    logo,
    art: artworkFor(app),
    tagline: submissions[0]?.tagline || description,
    description,
    developer,
    type,
    category,
    group: groupFor(app),
    featured: !!app.featured,
    awardCycle: Math.max(0, ...awarded),
    submittedAt: submitted.length ? Math.min(...submitted) : 0,
    uniqueOpens: stats?.uniqueOpens ?? 0,
    opens: stats?.opens ?? 0,
    saves: stats?.saves ?? 0,
  }
}

function byArtwork(a: CatalogApp, b: CatalogApp) {
  return Number(b.art !== b.logo) - Number(a.art !== a.logo)
}

function byEditorialOrder(a: CatalogApp, b: CatalogApp) {
  return Number(b.featured) - Number(a.featured) || b.awardCycle - a.awardCycle || byArtwork(a, b)
}

export function buildMiniAppCatalog(
  source: { apps: CompetitionCatalogApp[], collections?: CatalogCollection[] },
  stats: ReadonlyMap<string, MiniAppStats>,
  { generatedAt, partial }: Pick<MiniAppCatalog, 'generatedAt' | 'partial'>,
): MiniAppCatalog {
  const apps = source.apps.filter(isBrowsable).map(app => toCatalogApp(app, stats.get(app.id))).sort(byEditorialOrder)
  const ids = new Set(apps.map(app => app.id))
  const collections = (source.collections ?? [])
    .map(({ id, title, description, apps }) => ({ id, title, description, apps: apps.filter(app => ids.has(app)) }))
    .filter(collection => collection.apps.length)
  return { generatedAt, partial, apps, collections }
}

export function buildMiniAppListing(source: CompetitionCatalogApp, catalog: MiniAppCatalog): MiniAppListing {
  const { media, submissions } = source
  const [latest] = submissions
  const app = catalog.apps.find(item => item.id === source.id) ?? toCatalogApp(source)
  const siblings = catalog.apps.filter(item => item.group === app.group && item.id !== app.id)
  const team = [latest?.teamName, ...latest?.teamMembers ?? []].filter(Boolean).join(', ')
  return {
    generatedAt: catalog.generatedAt,
    partial: catalog.partial,
    app,
    isLaunchable: isBrowsable(source),
    isListed: source.availability === 'listed',
    about: media?.description || latest?.description || source.description,
    screenshots: media?.screenshots ?? submissions.find(entry => entry.screenshots.length)?.screenshots ?? [],
    developer: source.developer || (latest ? `@${latest.login}` : null),
    team: team || null,
    xAccount: submissions.find(entry => entry.xAccount)?.xAccount ?? null,
    source: source.source ?? submissions.find(entry => entry.source)?.source ?? null,
    demo: submissions.find(entry => entry.video)?.video ?? null,
    awards: submissions.flatMap(({ award, cycle }) => award ? [{ ...award, cycle: cycle.slice(5) }] : []),
    related: [
      ...siblings.filter(item => item.category === app.category),
      ...siblings.filter(item => item.category !== app.category),
    ].slice(0, RELATED_LIMIT),
  }
}

export function trendingApps(apps: CatalogApp[]): CatalogApp[] {
  const opened = apps
    .filter(app => app.uniqueOpens)
    .sort((a, b) => b.uniqueOpens - a.uniqueOpens || b.saves - a.saves || a.name.localeCompare(b.name, 'en'))
    .slice(0, TRENDING_LIMIT)
  return opened.length < MIN_TRENDING_APPS ? [] : opened
}

export function recentApps({ apps, generatedAt }: Pick<MiniAppCatalog, 'apps' | 'generatedAt'>) {
  const dated = apps.filter(app => app.submittedAt).sort((a, b) => b.submittedAt - a.submittedAt)
  const thisWeek = dated.filter(app => app.submittedAt >= generatedAt - WEEK_MS)
  return { thisWeek: thisWeek.length > 0, apps: thisWeek.length ? thisWeek : dated }
}

export function collectionApps({ apps, collections }: Pick<MiniAppCatalog, 'apps' | 'collections'>, id: string): CatalogApp[] {
  const byId = new Map(apps.map(app => [app.id, app]))
  return collections.find(collection => collection.id === id)?.apps.flatMap(app => byId.get(app) ?? []) ?? []
}

export function discoverShelves(catalog: MiniAppCatalog) {
  const { apps, collections } = catalog
  const money = apps.filter(app => app.group !== 'other')
  const editorsPicks = money.filter(app => app.featured || app.awardCycle)
  const trending = trendingApps(money)
  const recent = recentApps(catalog)
  return {
    hero: [...new Set([...money.filter(app => app.featured), ...trending, ...apps.filter(app => app.awardCycle)])].slice(0, HERO_LIMIT).sort(byArtwork),
    trending: trending.slice(0, RAIL_LIMIT),
    picks: trending.length ? [] : editorsPicks.slice(0, RAIL_LIMIT),
    money: money.filter(app => app.group !== 'pay').slice(0, RAIL_LIMIT),
    collections: collections.map(collection => ({ ...collection, art: collectionApps(catalog, collection.id)[0]!.art })),
    recent: { ...recent, apps: recent.apps.slice(0, RECENT_LIMIT) },
    groups: MINI_APP_GROUPS.map((group) => {
      const members = apps.filter(app => app.group === group)
      return { group, count: members.length, cover: members[0] }
    }).filter(tile => tile.count),
  }
}

export function groupShelves(catalog: MiniAppCatalog, group: MiniAppGroup) {
  const apps = catalog.apps.filter(app => app.group === group)
  return {
    apps,
    hero: apps.slice(0, HERO_LIMIT).sort(byArtwork),
    trending: trendingApps(apps).slice(0, RAIL_LIMIT),
    playAndEarn: group === 'other' ? collectionApps(catalog, 'play-and-win') : [],
  }
}

export function popularApps(apps: CatalogApp[], group: MiniAppGroup | null): CatalogApp[] {
  const bySaves = [...apps].sort((a, b) => b.saves - a.saves)
  const top = (wanted: MiniAppGroup, count: number) => bySaves.filter(app => app.group === wanted).slice(0, count)
  return group ? top(group, POPULAR_LIMIT) : MINI_APP_GROUPS.flatMap(wanted => top(wanted, POPULAR_LIMIT / MINI_APP_GROUPS.length))
}

export function categoryCounts(apps: CatalogApp[]): { category: MiniAppCategory, count: number }[] {
  const counts = new Map<MiniAppCategory, number>()
  for (const { category } of apps) {
    if (category)
      counts.set(category, (counts.get(category) ?? 0) + 1)
  }
  return [...counts].map(([category, count]) => ({ category, count })).sort((a, b) => b.count - a.count)
}

export function availableSorts(apps: CatalogApp[], defaultSort: CatalogSort = 'featured'): CatalogSort[] {
  return CATALOG_SORTS.filter((sort) => {
    if (sort === defaultSort || sort === 'name')
      return true
    return sort !== 'featured' && sort !== 'trending' && apps.some(app => app[SORT_FIELDS[sort]])
  })
}

export function sortApps(apps: CatalogApp[], sort: CatalogSort): CatalogApp[] {
  if (sort === 'featured')
    return apps
  if (sort === 'name')
    return [...apps].sort((a, b) => a.name.localeCompare(b.name, 'en'))
  const field = SORT_FIELDS[sort]
  return [...apps].sort((a, b) => b[field] - a[field])
}

export function rankByName(apps: CatalogApp[], query: string): CatalogApp[] {
  const needle = query.trim().toLowerCase()
  const rank = ({ name }: CatalogApp) => {
    const index = name.toLowerCase().indexOf(needle)
    return index === 0 ? 0 : index > 0 ? 1 : 2
  }
  return [...apps].sort((a, b) => rank(a) - rank(b))
}

export function matchCategories(apps: CatalogApp[], query: string, label: (category: MiniAppCategory) => string): CategoryMatch[] {
  const needle = query.trim().toLowerCase()
  if (!needle)
    return []
  return MINI_APP_GROUPS
    .flatMap(group => categoryCounts(apps.filter(app => app.group === group)).map(entry => ({ group, ...entry })))
    .filter(({ category }) => label(category).toLowerCase().includes(needle))
    .sort((a, b) => b.count - a.count)
}

export function parseAppUrl(input: string): string | null {
  const value = input.trim()
  if (!value || /\s/.test(value) || /^(?!https:)[a-z][a-z\d+.-]*:\/\//i.test(value))
    return null
  const candidate = /^https:\/\//i.test(value) ? value : `https://${value}`
  if (!URL.canParse(candidate))
    return null
  const { hostname, href, port, username } = new URL(candidate)
  return !username && !port && /^[a-z\d.-]+\.[a-z]{2,}$/i.test(hostname) ? href : null
}
