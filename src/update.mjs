import { writeFileSync } from 'node:fs'
import { calendar, collect, score } from './stats.mjs'
import { render } from './render.mjs'

const days = calendar()
const stats = score(days, await collect(days))
console.log(stats)
const desktop = render(stats)
const mobile = render(stats, true)
writeFileSync(new URL('../pit-wall.svg', import.meta.url), desktop)
writeFileSync(new URL('../pit-wall-mobile.svg', import.meta.url), mobile)
