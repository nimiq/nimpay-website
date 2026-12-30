/* eslint-disable test/no-import-node-test -- The repo runs tests with Node. */
import type { CompetitionCatalogApp, CompetitionSubmission } from '../utils/competitionCatalog.ts'
import type { MiniAppStats } from '../utils/miniAppCatalog.ts'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { availableSorts, buildMiniAppCatalog, buildMiniAppListing, discoverShelves, groupFor, parseAppUrl, rankByName, recentApps, sortApps, trendingApps } from '../utils/miniAppCatalog.ts'

const NOW = Date.parse('2026-12-30T00:00:00Z')
const DAY = 86_400_000

function submission(entry: Partial<CompetitionSubmission> = {}): CompetitionSubmission {
  return {
    id: 'cycle2/builder',
    cycle: 'cycle2',
    login: 'builder',
    name: 'App',
    tagline: 'Short line',
    description: 'Full description',
    category: 'Other',
    icon: null,
    thumbnail: null,
    screenshots: [],
    source: null,
    video: null,
    teamMembers: [],
    xAccount: null,
    submittedAt: null,
    ...entry,
  }
}

function catalogApp(id: string, app: Partial<CompetitionCatalogApp> = {}): CompetitionCatalogApp {
  return {
    id,
    slug: id.split('/').at(-1)!,
    name: id,
    url: 'https://app.example',
    category: null,
    type: 'nimiq',
    description: 'Description',
    logo: 'https://cdn.example/logo.png',
    developer: null,
    source: null,
    featured: false,
    availability: 'reachable',
    submissions: [],
    ...app,
  }
}

function catalogOf(apps: CompetitionCatalogApp[], stats: Record<string, Partial<MiniAppStats>> = {}) {
  const complete = Object.entries(stats).map(([id, entry]) => [id, { uniqueOpens: 0, opens: 0, saves: 0, ...entry }] as const)
  return buildMiniAppCatalog({ apps }, new Map(complete), { generatedAt: NOW, partial: false })
}

test('lists only apps that can be opened', () => {
  const { apps } = catalogOf([
    catalogApp('nimiq/listed', { availability: 'listed' }),
    catalogApp('competition/cycle2/reachable'),
    catalogApp('competition/cycle2/down', { availability: 'unavailable' }),
    catalogApp('competition/cycle2/unknown', { availability: 'unconfirmed' }),
    catalogApp('nimiq/insecure', { availability: 'listed', url: 'http://app.example' }),
  ])
  assert.deepEqual(apps.map(app => app.id), ['nimiq/listed', 'competition/cycle2/reachable'])
})

test('groups games under Other even when they were entered as Earn', () => {
  assert.equal(groupFor(catalogApp('a', { category: 'Games', submissions: [submission({ category: 'Earn' })] })), 'other')
  assert.equal(groupFor(catalogApp('a', { submissions: [submission({ category: 'Save' })] })), 'save')
  assert.equal(groupFor(catalogApp('a', { category: 'Shopping & deals', submissions: [submission()] })), 'pay')
  assert.equal(groupFor(catalogApp('a', { category: 'Earning' })), 'earn')
  assert.equal(groupFor(catalogApp('a', { category: 'Social' })), 'other')
})

test('shows top picks until three money apps have opens', () => {
  const apps = ['pay', 'save', 'earn'].map(category => catalogApp(category, { featured: true, submissions: [submission({ category })] }))
  const few = discoverShelves(catalogOf(apps, { pay: { uniqueOpens: 9 }, save: { saves: 4 }, earn: { saves: 2 } }))
  assert.deepEqual(few.trending, [])
  assert.equal(few.picks.length, 3)

  const ranked = discoverShelves(catalogOf(apps, { pay: { uniqueOpens: 1 }, save: { uniqueOpens: 9 }, earn: { uniqueOpens: 5 } }))
  assert.equal(ranked.trending.length, 3)
  assert.deepEqual(ranked.picks, [])
})

test('ranks trending by unique opens and Most opened by launches', () => {
  const { apps } = catalogOf(['a', 'b', 'c', 'd'].map(id => catalogApp(id)), {
    a: { uniqueOpens: 20, opens: 90, saves: 10 },
    b: { uniqueOpens: 20, opens: 30, saves: 80 },
    c: { uniqueOpens: 70, opens: 80 },
    d: { saves: 50 },
  })
  assert.deepEqual(trendingApps(apps).map(app => app.id), ['c', 'b', 'a'])
  assert.deepEqual(sortApps(apps, 'opens').map(app => app.id), ['a', 'c', 'b', 'd'])
})

test('offers a sort only when some app has its number', () => {
  const { apps } = catalogOf([catalogApp('a'), catalogApp('b')], { a: { uniqueOpens: 5, saves: 10 } })
  assert.deepEqual(availableSorts(apps), ['featured', 'saves', 'name'])
  assert.deepEqual(availableSorts(apps, 'trending'), ['trending', 'saves', 'name'])
})

test('falls back to the latest apps when nothing is new this week', () => {
  const dated = (id: string, days: number) => catalogApp(id, { submissions: [submission({ submittedAt: new Date(NOW - days * DAY).toISOString() })] })
  const week = recentApps(catalogOf([dated('old', 30), dated('new', 2), catalogApp('undated')]))
  assert.deepEqual([week.thisWeek, week.apps.map(app => app.id)], [true, ['new']])
  const quiet = recentApps(catalogOf([dated('older', 60), dated('old', 30)]))
  assert.deepEqual([quiet.thisWeek, quiet.apps.map(app => app.id)], [false, ['old', 'older']])
})

test('suggests apps of the same group, same category first', () => {
  const app = catalogApp('main', { category: 'Games' })
  const source = [app, catalogApp('social', { category: 'Social' }), catalogApp('game', { category: 'Games' }), catalogApp('earn', { category: 'Earning' })]
  assert.deepEqual(buildMiniAppListing(app, catalogOf(source)).related.map(item => item.id), ['game', 'social'])
})

test('describes an unreachable entry without making it launchable', () => {
  const entry = catalogApp('competition/cycle2/down', {
    availability: 'unavailable',
    submissions: [submission({ award: { title: 'Winner', announcement: 'https://nimiq.com/blog/' } })],
  })
  const listing = buildMiniAppListing(entry, catalogOf([entry]))
  assert.equal(listing.isLaunchable, false)
  assert.equal(listing.about, 'Full description')
  assert.equal(listing.developer, '@builder')
  assert.deepEqual(listing.awards, [{ title: 'Winner', announcement: 'https://nimiq.com/blog/', cycle: '2' }])
})

test('puts names starting with the query before other matches', () => {
  const { apps } = catalogOf(['Super Nim', 'Tool', 'Nim Shop'].map(name => catalogApp(name, { name })))
  assert.deepEqual(rankByName(apps, ' nim ').map(app => app.name), ['Nim Shop', 'Super Nim', 'Tool'])
})

test('accepts only https web addresses as app links', () => {
  assert.equal(parseAppUrl('app.example/play?x=1'), 'https://app.example/play?x=1')
  assert.equal(parseAppUrl('https://app.example'), 'https://app.example/')
  for (const input of ['', 'gift cards', 'swap', 'http://app.example', 'ftp://app.example', 'https://user@app.example', 'app.example:8443/play', 'javascript:alert(1)'])
    assert.equal(parseAppUrl(input), null, input)
})
