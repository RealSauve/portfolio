import puppeteer from 'puppeteer-core'
import fs from 'node:fs'

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
const BASE = 'http://localhost:5199'
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const browser = await puppeteer.launch({
  executablePath: EDGE,
  headless: 'new',
  args: ['--force-device-scale-factor=1', '--hide-scrollbars'],
  defaultViewport: { width: 1900, height: 1035, deviceScaleFactor: 1 },
})
const page = await browser.newPage()
const requests = []
page.on('request', (r) => {
  const u = r.url()
  if (u.includes('ipwho.is') || u.includes('open-meteo') || u.includes('track.mp3')) requests.push(u)
})
await page.goto(BASE, { waitUntil: 'networkidle2', timeout: 45000 })
await page.evaluate(() => document.fonts.ready)
await sleep(800)

const out = {}

out.fonts = await page.evaluate(() => ({
  interTight800: document.fonts.check('800 70px "Inter Tight"'),
  interTightLoaded: [...document.fonts].filter((f) => f.family.includes('Inter Tight')).map((f) => `${f.family} ${f.weight} ${f.status}`),
  dmSans400: document.fonts.check('400 16px "DM Sans"'),
  dmSans600: document.fonts.check('600 20px "DM Sans"'),
  dmSansLoaded: [...document.fonts].filter((f) => f.family.includes('DM Sans')).map((f) => `${f.family} ${f.weight} ${f.status}`),
  headlineFamily: getComputedStyle(document.querySelector('[data-object="headline"] h1')).fontFamily,
  bodyFamily: getComputedStyle(document.body).fontFamily,
  buttonFamily: (() => { const b = document.querySelector('.menu-bar button') || document.querySelector('[aria-label="Music player"] button'); return b ? getComputedStyle(b).fontFamily : null })(),
  svgTextFamily: document.querySelector('svg text') ? getComputedStyle(document.querySelector('svg text')).fontFamily : null,
}))

out.requests = requests
out.location = await page.evaluate(() => {
  const raw = sessionStorage.getItem('portfolio-visitor-location')
  return raw ? JSON.parse(raw) : null
})

// Pressed pill state
const folderPoint = await page.evaluate(() => {
  const el = document.querySelector('[data-object="folder-pm-talks"]')
  const svg = el.querySelector('svg').getBoundingClientRect()
  return { x: svg.left + svg.width / 2, y: svg.top + svg.height / 2 }
})
await page.mouse.move(folderPoint.x, folderPoint.y)
await page.mouse.down()
await sleep(150)
out.pressed = await page.evaluate(() => {
  const pill = document.querySelector('[data-object="folder-pm-talks"] .folder-pill')
  const cs = getComputedStyle(pill)
  return { pressed: pill.getAttribute('data-pressed'), background: cs.backgroundColor, color: cs.color }
})
// Move past the 4px threshold first so the release does not navigate away.
await page.mouse.move(folderPoint.x + 10, folderPoint.y, { steps: 3 })
await page.mouse.up()
await sleep(200)
out.released = await page.evaluate(() => {
  const pill = document.querySelector('[data-object="folder-pm-talks"] .folder-pill')
  const cs = getComputedStyle(pill)
  return { pressed: pill.getAttribute('data-pressed'), background: cs.backgroundColor, color: cs.color }
})

// Independent drags
const before = await page.evaluate(() => {
  const slugs = ['tripmate-ai-agent', 'pm-talks', 'tickets-mgmt', 'hesed-v2', 'my-portfolio']
  const o = {}
  for (const s of slugs) {
    const b = document.querySelector(`[data-object="folder-${s}"]`).getBoundingClientRect()
    o[s] = { left: b.left, top: b.top }
  }
  return o
})
const target = await page.evaluate(() => {
  const el = document.querySelector('[data-object="folder-tickets-mgmt"]')
  const svg = el.querySelector('svg').getBoundingClientRect()
  return { x: svg.left + svg.width / 2, y: svg.top + svg.height / 2 }
})
await page.mouse.move(target.x, target.y)
await page.mouse.down()
await page.mouse.move(target.x + 30, target.y + 10, { steps: 6 })
await page.mouse.up()
await sleep(400)
out.independentDrag = await page.evaluate((before) => {
  const slugs = ['tripmate-ai-agent', 'pm-talks', 'tickets-mgmt', 'hesed-v2', 'my-portfolio']
  const after = {}
  for (const s of slugs) {
    const b = document.querySelector(`[data-object="folder-${s}"]`).getBoundingClientRect()
    after[s] = { left: b.left, top: b.top, dx: b.left - before[s].left, dy: b.top - before[s].top }
  }
  return { after, url: location.href }
}, before)

// Pill metrics
out.pill = await page.evaluate(() => {
  const pill = document.querySelector('[data-object="folder-tripmate-ai-agent"] .folder-pill')
  const cs = getComputedStyle(pill)
  const b = pill.getBoundingClientRect()
  return {
    fontSize: cs.fontSize,
    fontWeight: cs.fontWeight,
    lineHeight: cs.lineHeight,
    padding: `${cs.paddingTop} ${cs.paddingRight} ${cs.paddingBottom} ${cs.paddingLeft}`,
    borderRadius: cs.borderRadius,
    maxWidth: cs.maxWidth,
    width: b.width,
    height: b.height,
    color: cs.color,
    background: cs.backgroundColor,
    text: pill.textContent,
  }
})

// Foolder icon dimensions
out.folderIcon = await page.evaluate(() => {
  const svg = document.querySelector('[data-object="folder-tripmate-ai-agent"] svg')
  const b = svg.getBoundingClientRect()
  const filter = getComputedStyle(svg).filter
  return { width: b.width, height: b.height, filter, viewBox: svg.getAttribute('viewBox') }
})

// Menu time format
out.menuTime = await page.evaluate(() => {
  const t = document.querySelector('.menu-bar__time')
  return { text: t.textContent, json: JSON.stringify(t.textContent), aria: t.getAttribute('aria-label') }
})

// Font test route
const ft = await browser.newPage()
await ft.setViewport({ width: 1400, height: 1100, deviceScaleFactor: 1 })
await ft.goto(`${BASE}/font-test`, { waitUntil: 'networkidle2', timeout: 45000 })
await ft.evaluate(() => document.fonts.ready)
await sleep(500)
out.fontTest = await ft.evaluate(() => {
  const body = document.body.innerText
  return {
    hasSchibsted: body.includes('Schibsted'),
    hasHanken: body.includes('Hanken'),
    hasInterTight: body.includes('Inter Tight'),
    hasArchivo: body.includes('Archivo'),
    hasBricolage: body.includes('Bricolage'),
    headings: [...document.querySelectorAll('h1,h2,h3')].slice(0, 12).map((h) => h.textContent.trim()),
  }
})
await ft.screenshot({ path: 'screenshots/font-test-current.png' })
await ft.close()

// Weather icon palette after fix
out.weatherPalette = await page.evaluate(() => {
  const weather = document.querySelector('[aria-label^="Seven day weather"]')
  const svg = weather.querySelector('svg')
  return {
    fills: svg ? [...svg.querySelectorAll('[fill]')].map((e) => e.getAttribute('fill')) : [],
    strokes: svg ? [...svg.querySelectorAll('[stroke]')].map((e) => e.getAttribute('stroke')) : [],
  }
})

out.fontTestScreenshotExists = fs.existsSync('screenshots/font-test.png')
out.fontTestScreenshotSize = out.fontTestScreenshotExists ? fs.statSync('screenshots/font-test.png').size : 0

console.log(JSON.stringify(out, null, 2))
await browser.close()
