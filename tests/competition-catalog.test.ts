/* eslint-disable test/no-import-node-test -- The repo runs tests with Node. */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { competitionIndex, findCompetitionApp } from '../utils/competitionCatalog.ts'

const availability = ['listed', 'reachable', 'unavailable', 'unconfirmed'] as const
const apps = availability.map((status, index) => ({
  id: index === 0 ? 'nimiq/first' : `competition/cycle2/builder${  index}`,
  slug: `app${  index}`,
  name: `App ${  index}`,
  url: 'https://app.example',
  category: null,
  type: index === 0 ? 'nimiq' as const : null,
  description: 'Game',
  logo: '',
  developer: null,
  source: null,
  availability: status,
  submissions: [{
    id: `cycle2/builder${  index}`,
    cycle: 'cycle2',
    login: `builder${  index}`,
    name: `App ${  index}`,
    tagline: '',
    description: 'Full description',
    category: 'Games',
    icon: null,
    thumbnail: null,
    screenshots: [],
    source: null,
    video: null,
    teamMembers: [],
    award: index === 2 ? { title: 'Winner', announcement: 'https://nimiq.com/blog/' } : undefined,
  }],
}))

test('adds only reachable competition apps to discovery and retains unavailable winners in the archive', () => {
  const index = competitionIndex(apps)
  assert.deepEqual(index.apps.map(app => app.id), ['competition/cycle2/builder1'])
  assert.deepEqual(index.cycles[0]?.entries.map(entry => entry.name), ['App 2', 'App 0', 'App 1', 'App 3'])
  assert.equal(index.cycles[0]?.entries[0]?.award?.title, 'Winner')
})

test('finds the existing app route by the competition submission ID', () => {
  assert.equal(findCompetitionApp(apps, 'cycle2/builder0')?.id, 'nimiq/first')
  assert.equal(findCompetitionApp(apps, 'competition/cycle2/builder1')?.name, 'App 1')
})
