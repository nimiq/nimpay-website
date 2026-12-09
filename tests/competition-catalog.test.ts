/* eslint-disable test/no-import-node-test -- The repo runs tests with Node. */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { competitionIndex, findCompetitionApp } from '../utils/competitionCatalog.ts'
import { mergeDirectoryApps } from '../utils/miniAppDirectory.ts'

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
    icon: index === 2 ? 'https://app.example/submission-icon.png' : null,
    thumbnail: null,
    screenshots: [],
    source: null,
    video: null,
    teamMembers: [],
    award: index === 2 ? { title: 'Winner', announcement: 'https://nimiq.com/blog/' } : undefined,
  }],
}))

test('merges competition apps once per canonical ID and retains archived submissions for cycle browsing', () => {
  const index = competitionIndex(apps)
  const directory = mergeDirectoryApps([{
    ...apps[0]!,
    slug: 'first',
    category: 'Games',
    type: 'nimiq',
    featured: true,
    logo: 'https://app.example/logo.png',
  }], index.apps)
  assert.deepEqual(index.cycles, ['cycle2'])
  const first = directory.filter(app => app.id === 'nimiq/first')
  assert.equal(first.length, 1)
  assert.equal(first[0]?.featured, true)
  assert.equal(first[0]?.logo, 'https://app.example/logo.png')
  assert.deepEqual(first[0]?.cycles, ['cycle2'])
  assert.deepEqual(directory.filter(app => app.availability === 'reachable').map(app => app.id), ['competition/cycle2/builder1'])
  assert.equal(directory.filter(app => app.cycles.includes('cycle2')).length, 4)
  assert.equal(directory.find(app => app.id === 'competition/cycle2/builder2')?.logo, 'https://app.example/submission-icon.png')
  assert.equal(findCompetitionApp(apps, 'cycle2/builder2')?.submissions[0]?.award?.title, 'Winner')
})

test('finds the existing app route by the competition submission ID', () => {
  assert.equal(findCompetitionApp(apps, 'cycle2/builder0')?.id, 'nimiq/first')
  assert.equal(findCompetitionApp(apps, 'competition/cycle2/builder1')?.name, 'App 1')
})
