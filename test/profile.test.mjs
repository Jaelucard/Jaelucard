import test from 'node:test'
import assert from 'node:assert/strict'
import { calendar, collect, score } from '../src/stats.mjs'
import { render } from '../src/render.mjs'

const days = calendar(new Date('2026-12-20T16:00:00Z'))
const commit = (sha, date) => ({
  sha,
  commit: { author: { date } },
  author: { login: 'Jaelucard' },
  repository: { private: false },
})

test('42 complete days roll over at midnight in Singapore', () => {
  assert.equal(days.length, 42)
  assert.equal(days[0], '2026-11-09')
  assert.equal(days.at(-1), '2026-12-20')
  assert.equal(calendar(new Date('2026-12-20T15:59:59Z')).at(-1), '2026-12-19')
})
test('only unique public commits by Jaelucard inside the period count', () => {
  const stats = score(days, [
    commit('early', '2026-11-08T15:59:59Z'),
    commit('a', '2026-11-08T16:00:00Z'),
    commit('a', '2026-11-08T16:00:00Z'),
    commit('b', '2026-11-22T16:00:00Z'),
    commit('c', '2026-12-06T16:00:00Z'),
    commit('d', '2026-12-07T04:30:00+08:00'),
    commit('late', '2026-12-20T16:00:00Z'),
    { ...commit('e', days[1]), repository: { private: true } },
    { ...commit('f', days[1]), author: { login: 'github-actions[bot]' } },
  ])
  assert.equal(stats.total, 4)
  assert.deepEqual(
    stats.sectors.map((s) => s.count),
    [1, 1, 2],
  )
  assert.deepEqual(stats.fastest, { day: '07 DEC', count: 2 })
})
test('ties use the most recent date, empty periods have no fastest lap', () => {
  assert.deepEqual(score(days, [commit('a', days[1]), commit('b', days[9])]).fastest, {
    day: '18 NOV',
    count: 1,
  })
  assert.deepEqual(score(days, []).fastest, { day: '—', count: 0 })
})
test('page through all results and reject partial data', async () => {
  const rows = await collect(days, async (url) => {
    const page = Number(url.searchParams.get('page'))
    return { total_count: 101, items: page === 1 ? Array(100).fill(1) : [2] }
  })
  assert.equal(rows.length, 101)
  await assert.rejects(
    collect(days, async () => ({ total_count: 2, items: [1] })),
    /Truncated/,
  )
})
test('both layouts handle a new year and a singular commit', () => {
  const period = calendar(new Date('2027-01-03T00:00:00Z'))
  const stats = score(period, [commit('a', period.at(-1))])
  for (const mobile of [false, true]) {
    const svg = render(stats, mobile)
    assert.match(svg, /22 NOV 2026 – 02 JAN 2027/)
    assert.match(svg, />1 commit<\/text>/)
    assert.match(svg, /prefers-reduced-motion/)
    assert.doesNotMatch(svg, /undefined|NaN|<script/)
  }
})
