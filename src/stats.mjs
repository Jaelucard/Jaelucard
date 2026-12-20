import { setTimeout as sleep } from 'node:timers/promises'

const USER = 'Jaelucard'
const DAY = 86400000
const SGT = 8 * 3600000
const iso = (ms) => new Date(ms).toISOString().slice(0, 10)
const month = new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' })
function label(date) {
  return date.slice(8) + ' ' + month.format(new Date(date)).toUpperCase()
}

// Work on Singapore calendar days throughout. Today's partial day is excluded.
export function calendar(now = Date.now()) {
  const today = Date.parse(iso(+now + SGT))
  return Array.from({ length: 42 }, (_, i) => iso(today + (i - 42) * DAY))
}

export function score(days, items) {
  const counts = days.map(() => 0)
  const seen = new Set()
  for (const item of items) {
    if (item.repository?.private !== false || item.author?.login?.toLowerCase() !== USER.toLowerCase())
      continue
    const time = Date.parse(item.commit?.author?.date)
    if (!item.sha || !Number.isFinite(time)) throw new Error('Missing commit ID or date')
    const index = days.indexOf(iso(time + SGT))
    if (index < 0 || seen.has(item.sha)) continue
    seen.add(item.sha)
    counts[index]++
  }
  const sectors = [0, 14, 28].map((i) => ({
    dates: label(days[i]) + ' – ' + label(days[i + 13]),
    count: counts.slice(i, i + 14).reduce((a, b) => a + b, 0),
  }))
  const best = Math.max(...counts)
  const first = days[0],
    last = days.at(-1)
  const year = (d) => d.slice(0, 4)
  const start = label(first) + (year(first) === year(last) ? '' : ' ' + year(first))
  return {
    period: start + ' – ' + label(last) + ' ' + year(last),
    sectors,
    total: seen.size,
    fastest: { day: best ? label(days[counts.lastIndexOf(best)]) : '—', count: best },
  }
}

async function search(url) {
  for (let attempt = 0; ; attempt++) {
    try {
      const response = await fetch(url, {
        headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'Jaelucard-pit-wall' },
        signal: AbortSignal.timeout(25000),
      })
      if (!response.ok) throw new Error('GitHub commit search returned HTTP ' + response.status)
      const data = await response.json()
      if (
        data.incomplete_results !== false ||
        !Number.isInteger(data.total_count) ||
        !Array.isArray(data.items)
      ) {
        throw new Error('Incomplete GitHub search result')
      }
      return data
    } catch (error) {
      if (attempt >= 2) throw error
      console.warn(error.message + '; retrying')
      await sleep(attempt === 0 ? 5000 : 65000)
    }
  }
}

export async function collect(days, request = search) {
  // GitHub filters by author date. Fetch a buffer at the edges, then use
  // the exact UTC offset on each commit when assigning Singapore days.
  const from = iso(Date.parse(days[0]) - DAY),
    to = iso(Date.parse(days.at(-1)) + DAY)
  const url = new URL('https://api.github.com/search/commits')
  url.searchParams.set('q', 'author:' + USER + ' is:public author-date:' + from + '..' + to)
  url.searchParams.set('per_page', '100')
  const rows = []
  let total
  for (let page = 1; ; page++) {
    url.searchParams.set('page', String(page))
    const result = await request(url)
    total ??= result.total_count
    if (total !== result.total_count) throw new Error('Search changed during pagination')
    // Search caps each query at 1,000 hits. Split unusually busy windows.
    if (total > 1000) {
      if (days.length === 1) throw new Error('GitHub daily search limit reached')
      const mid = Math.floor(days.length / 2)
      return [
        ...(await collect(days.slice(0, mid), request)),
        ...(await collect(days.slice(mid), request)),
      ]
    }
    rows.push(...result.items)
    if (rows.length === total) return rows
    if (result.items.length < 100 || rows.length > total) throw new Error('Truncated GitHub search')
  }
}
