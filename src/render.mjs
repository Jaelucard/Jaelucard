import { readFileSync } from 'node:fs'

const read = (file) => readFileSync(new URL(file, import.meta.url), 'utf8')
const portrait = read('portrait.svg')
const points = JSON.parse(read('track.json'))
const license = read('LICENSE-track.txt')
const quotes = JSON.parse(read('radio.json'))
const fg = '#f2f3f6',
  muted = '#a9b0bd',
  red = '#ff4957',
  purple = '#cc8bff',
  green = '#46e4a6',
  yellow = '#ffd159',
  rule = '#3c424e',
  bg = '#0d0f14'
const colors = [green, yellow, purple]
const commits = (n) => n + (n === 1 ? ' commit' : ' commits')
const stack = [
  ['Languages', 'Python · TypeScript · Rust · C · SQL'],
  ['AI / ML', 'PyTorch · scikit-learn · DeepSeek'],
  ['Backend', 'FastAPI · Express · WebSockets'],
  ['Frontend', 'React · Next.js'],
  ['Tools', 'Docker · Linux · Git'],
]
const focus = 'AI agents · LLM evaluation'
const team = 'SUTD / Zhejiang University'
const role = 'AI & Backend Engineer'
const site = 'jarrodlow.com'

// The same measured sector boundaries drive the route colours and radio cues.
function circuit({ add, rect }, x, y, w) {
  const xy = points.map(([a, b]) => [+(x + (a * w) / 1432).toFixed(2), +(y + (b * w) / 1432).toFixed(2)])
  const lengths = [0]
  for (let i = 1; i < xy.length; i++)
    lengths[i] = lengths[i - 1] + Math.hypot(xy[i][0] - xy[i - 1][0], xy[i][1] - xy[i - 1][1])
  const stops = [0, 0.32, 0.685, 1].map((f) => lengths.findIndex((d) => d >= f * lengths.at(-1)))
  add('<!--\n' + license + '-->')
  colors.forEach((color, i) =>
    add(
      `<polyline points="${xy.slice(stops[i], stops[i + 1] + 1).join(' ')}" fill="none" stroke="${color}" stroke-linejoin="round" stroke-linecap="round" stroke-width="5"/>`,
    ),
  )
  rect(xy[0][0] - 5, xy[0][1] - 5, 10, 10, fg, 1, bg, 2)
  const laps = quotes.length / 3
  if (!Number.isInteger(laps) || !laps) throw Error('Provide three quotes per lap')
  const pct = (i) =>
    +(((Math.floor(i / 3) + lengths[stops[i % 3]] / lengths.at(-1)) * 100) / laps).toFixed(5)
  const transitions = quotes
    .map(
      (_, i) =>
        `@keyframes rx${i}{${i ? '0%{opacity:0}' : ''}${pct(i)}%{opacity:1}${pct(i + 1)}%{opacity:0}}.r${i}{animation-name:rx${i}}`,
    )
    .join('\n')
  add(`<style>
 @keyframes lap{from{stroke-dashoffset:0}to{stroke-dashoffset:-1000}}
 @keyframes signal{0%,100%{transform:scaleY(.5)}30%{transform:scaleY(.98)}65%{transform:scaleY(.25)}85%{transform:scaleY(.75)}}
 @media (prefers-reduced-motion:no-preference){
 .meter{animation:signal 1.28s ease-in-out infinite}
 .radio{animation-duration:${18 * laps}s;animation-iteration-count:infinite;animation-timing-function:steps(1,end)}
 ${transitions}
 .car{animation:lap 18s linear infinite}
 }
 </style>`)
  let d = 'M' + xy.join(' ') + 'Z'
  for (let [width, color] of [
    [15, '#0d0f14'],
    [10, '#fff'],
    [5, '#ff334d'],
  ])
    add(
      `<path class="car" d="${d}" pathLength="1000" stroke="${color}" stroke-width="${width}" stroke-dasharray=".1 999.9" stroke-dashoffset="-237" stroke-linecap="round" fill="none"/>`,
    )
}

function radio({ text, add, rect }, phone) {
  const x = phone ? 284 : 30,
    y = phone ? 339 : 639,
    end = phone ? 615 : 384
  const cx = phone ? 503 : 273,
    cy = phone ? 289 : 592
  ;[4, 8, 4, 10, 16, 24, 8, 4, 14, 28, 18, 8, 4, 10, 8, 18, 5, 8, 4].forEach((h, i) => {
    add(
      `<g class="meter" style="transform-origin:${cx + 2 + 6 * i}px ${cy}px;animation-delay:-${((17 * i) % 19) / 10}s">`,
    )
    rect(cx + 6 * i, cy - h / 2, 3, h, red, 1)
    add('</g>')
  })
  quotes.forEach(({ line, speaker }, i) => {
    const counter = String(i + 1).padStart(2, '0') + ' / ' + quotes.length
    add(`<g class="radio r${i}" opacity="${i === 0 ? 1 : 0}">`)
    if (speaker === 'Will Joseph and Lando Norris') {
      const [question, answer] = line.split('? ')
      text(x, y, 'JOSEPH', muted, 17, true)
      text(x, y + 37, 'NORRIS', yellow, 17, true)
      text(x + 77, y, question + '?', fg, phone ? 17 : 18)
      text(x + 77, y + 37, answer, fg, 20)
      text(end, y + 37, counter, muted, 16, false, 'end')
    } else {
      const credit = speaker
        .replace('Kimi Räikkönen’s race engineer', 'Räikkönen’s engineer')
        .toUpperCase()
      text(x, y, credit, yellow, 18, true, 'start', 0.5)
      text(end, y, counter, muted, 16, false, 'end')
      const size = Math.min(21, Math.floor((end - x) / ((line.length + 2) * 0.603)))
      text(x, y + 37, '“' + line + '”', fg, size)
    }
    add('</g>')
  })
}

export function render(stats, phone = false) {
  const W = phone ? 640 : 1120,
    H = phone ? 1020 : 748
  let s = []
  function add(t) {
    s.push(t)
  }
  const escape = (t) => t.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  add(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="'DejaVu Sans Mono',Consolas,monospace" fill="${fg}" xml:space="preserve">`,
  )
  function rect(x, y, w, h, fill = fg, r = 0, st = 'none', sw = 1) {
    add(
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${st}" stroke-width="${sw}"/>`,
    )
  }
  rect(0, 0, W, H, bg, 14)
  function text(x, y, t, col = fg, size = 20, bold = false, anchor = 'start', sp = 0) {
    add(
      `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" font-weight="${bold ? 'bold' : 'normal'}" fill="${col}" letter-spacing="${sp}">${escape(String(t))}</text>`,
    )
  }
  function line(x, y, end, stroke, width = 1, dash = 'none', dy = 0) {
    add(
      `<path d="M${x} ${y} L${end} ${y + dy}" stroke="${stroke}" stroke-width="${width}" stroke-dasharray="${dash}"/>`,
    )
  }
  function flag(x, y, width, height, step, col = fg) {
    for (let i = 0; i < width; i++)
      for (let j = 0; j < height; j++)
        if ((i + j) % 2 == 0) rect(x + step * i, y + step * j, step, step, col)
  }
  const x = phone ? 24 : 423,
    r = phone ? 615 : 1086
  function section(y, a, b = '', start = x) {
    rect(start, y - 16, 6, 19, red)
    text(start + 18, y, a, red, phone ? 21 : 20, true, 'start', 1.25)
    const size = b.length > 20 ? 17 : phone ? 19 : 18
    line(start + 31 + 14 * a.length, y - 7, r - (b ? b.length * size * 0.603 + 16 : 0), rule, 1.5)
    if (b) text(r, y, b, muted, size, false, 'end')
  }
  function field(y, a, b) {
    const font = phone ? 21 : 20,
      cell = font * 0.603
    text(x, y, a, muted, font)
    line(x + 14 + a.length * cell, y - 6, r - b.length * cell - 13, rule, 2, '2 7')
    text(r, y, b, fg, font, false, 'end')
  }
  add('<title>Jarrod Low · Singapore GP pit wall</title>')
  add(
    `<desc>Jaelucard’s race engineer duck and Singapore skyline. ${stats.period}. ${commits(stats.total)} in public repositories. Fastest lap ${stats.fastest.day}, ${commits(stats.fastest.count)}.</desc>`,
  )
  for (let i = 0; i < 3; i++)
    add(`<path fill="${red}" d="M${(phone ? 32 : 36) + i * 13} 24h9l-8 19h-9z"/>`)
  text(phone ? 83 : 89, 41, 'Jaelucard', fg, phone ? 22 : 21, true)
  text(215, 41, '~ $', red, 21, true)
  text(266, 41, './pitwall', fg, 21)
  rect(390, 25, 11, 19, red)
  text(W - 99, 40, phone ? 'SGP' : 'SINGAPORE GP', fg, 19, true, 'end', 1)
  flag(W - 77, 23, 7, 3, 7)
  line(25, 66, W - 25, rule, 1.5)

  if (phone) {
    add('<g transform="translate(-2,25) scale(.665)">')
    add(portrait)
    add('</g>')
    const col = 284
    section(108, 'DRIVER', '', col)
    text(col, 151, 'Jarrod Low', fg, 32, true)
    text(col, 182, role, fg, 22)
    text(col, 215, team, muted, 20)
    text(col, 245, site, fg, 20)
    section(296, 'TEAM RADIO', '', col)
    rect(493, 283, 123, 12, bg)
    section(437, 'TECH STACK')
    field(477, 'Focus', focus)
  } else {
    add(portrait)
    section(108, 'DRIVER', site)
    text(x, 153, 'Jarrod Low', fg, 30, true)
    text(r, 152, role, fg, 22, false, 'end')
    field(194, 'Team', team)
    field(226, 'Focus', focus)
    section(278, 'TECH STACK')
    rect(30, 583, 6, 19, red)
    text(48, 599, 'TEAM RADIO', red, 20, true, 'start', 1.25)
    line(194, 592, 258, rule, 1.5)
  }
  stack.forEach(([label, value], i) =>
    field(phone ? 514 + i * 37 : 317 + i * 32, phone && i === 0 ? 'Code' : label, value),
  )
  radio({ text, add, rect }, phone)

  section(phone ? 722 : 496, 'GITHUB GP', stats.period)
  circuit({ add, rect }, phone ? 28 : 432, phone ? 767 : 523, phone ? 176 : 205)
  text(phone ? 114 : 534, phone ? 922 : 679, 'MARINA BAY', fg, phone ? 18 : 17, true, 'middle', 2)
  const left = phone ? 232 : 689
  stats.sectors.forEach(({ dates, count }, i) => {
    const y = phone ? 774 + i * 42 : 545 + i * 34,
      c = colors[i]
    rect(left, y - 19, 41, 25, c, 2)
    text(left + 20, y, 'S' + (i + 1), bg, 18, true, 'middle')
    text(left + (phone ? 52 : 57), y, dates, muted, phone ? 18 : 17)
    text(r, y, commits(count), c, count >= 1000 ? 17 : phone ? 21 : 20, true, 'end')
  })
  line(left, phone ? 883 : 637, r, rule, 1.5)
  const baseline = phone ? 925 : 678
  text(left, baseline, 'TOTAL', fg, phone ? 21 : 20, true)
  text(r, baseline, commits(stats.total), fg, phone ? 23 : 24, true, 'end')
  const h = phone ? 56 : 40,
    top = H - h,
    y = top + h / 2 + 7
  add(
    `<defs><clipPath id="screen"><rect width="${W}" height="${H}" rx="14"/></clipPath></defs><g clip-path="url(#screen)">`,
  )
  rect(0, top, W, h, '#20232c')
  rect(0, top, 209, h, purple)
  add(`<path d="M209 ${top}h18l-18 ${h}Z" fill="${purple}"/>`)
  text(phone ? 22 : 27, y, 'FASTEST LAP', bg, phone ? 21 : 19, true, 'start', 2.2)
  text(256, y, stats.fastest.day, fg, phone ? 21 : 19, true)
  text(
    phone ? r : 354,
    y,
    commits(stats.fastest.count),
    purple,
    phone ? 22 : 19,
    true,
    phone ? 'end' : 'start',
  )
  if (!phone) text(r, y, 'PUBLIC COMMITS  /  42 DAYS', fg, 17, true, 'end', 0.6)
  add('</g></svg>')
  return s.join('\n') + '\n'
}
