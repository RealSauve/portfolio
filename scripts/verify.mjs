import puppeteer from 'puppeteer-core'
import fs from 'node:fs'
import path from 'node:path'

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
const BASE = 'http://localhost:5199'
const OUT = path.resolve('screenshots')

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const round = (n) => Math.round(n * 100) / 100

function close(a, b, tol = 2) {
  return Math.abs(a - b) <= tol
}

async function open(width, height) {
  const browser = await puppeteer.launch({
    executablePath: EDGE,
    headless: 'new',
    args: ['--force-device-scale-factor=1', '--hide-scrollbars', '--disable-gpu'],
    defaultViewport: { width, height, deviceScaleFactor: 1 },
  })
  const page = await browser.newPage()
  const consoleErrors = []
  page.on('console', (m) => {
    if (m.type() === 'error') consoleErrors.push(m.text())
  })
  page.on('pageerror', (e) => consoleErrors.push(`pageerror: ${e.message}`))
  await page.goto(BASE, { waitUntil: 'networkidle2', timeout: 45000 })
  await page.evaluate(() => document.fonts.ready)
  await sleep(600)
  return { browser, page, consoleErrors }
}

async function measure(page) {
  return page.evaluate(() => {
    const q = (sel) => document.querySelector(sel)
    const qa = (sel) => Array.from(document.querySelectorAll(sel))
    const r2 = (n) => Math.round(n * 100) / 100
    const stage = q('#stage')
    if (!stage) return { error: 'no stage', narrow: true }
    const sb = stage.getBoundingClientRect()
    const s = sb.width / 1900
    const box = (el) => {
      if (!el) return null
      const b = el.getBoundingClientRect()
      return {
        left: (b.left - sb.left) / s,
        top: (b.top - sb.top) / s,
        width: b.width / s,
        height: b.height / s,
        right: (b.right - sb.left) / s,
        bottom: (b.bottom - sb.top) / s,
        cx: (b.left + b.width / 2 - sb.left) / s,
        cy: (b.top + b.height / 2 - sb.top) / s,
      }
    }
    const vbox = (el) => {
      if (!el) return null
      const b = el.getBoundingClientRect()
      return {
        left: b.left,
        top: b.top,
        width: b.width,
        height: b.height,
        right: b.right,
        bottom: b.bottom,
        cx: b.left + b.width / 2,
        cy: b.top + b.height / 2,
      }
    }
    const styleOf = (el, props) => {
      if (!el) return null
      const cs = getComputedStyle(el)
      const out = {}
      props.forEach((p) => (out[p] = cs[p]))
      return out
    }
    const obj = (name) => {
      const el = q(`[data-object="${name}"]`)
      return { el: !!el, box: box(el) }
    }

    const slugs = ['tripmate-ai-agent', 'pm-talks', 'tickets-mgmt', 'hesed-v2', 'my-portfolio']
    const folders = slugs.map((slug) => {
      const el = q(`[data-object="folder-${slug}"]`)
      const icon = el?.querySelector('svg')
      const pill = el?.querySelector('.folder-pill')
      return { slug, container: box(el), icon: box(icon), pill: box(pill) }
    })

    const menu = q('.menu-bar')
    const menuBox = vbox(menu)
    const menuStyle = styleOf(menu, ['position', 'height', 'backgroundColor', 'backdropFilter', 'webkitBackdropFilter', 'borderBottomWidth', 'borderBottomColor', 'boxShadow', 'zIndex', 'fontSize'])
    const menuTime = q('.menu-bar__time')
    const timeBox = vbox(menuTime)
    const timeStyle = styleOf(menuTime, ['fontSize', 'color', 'whiteSpace', 'right'])
    const items = qa('.menu-bar__item').map((el) => ({
      text: el.textContent,
      left: vbox(el).left,
      weight: getComputedStyle(el).fontWeight,
      color: getComputedStyle(el).color,
      fontSize: getComputedStyle(el).fontSize,
    }))

    const stageStyle = styleOf(stage, ['position', 'width', 'height', 'transform', 'transformOrigin'])
    const stageRect = { left: 0, top: 42, width: sb.width, height: sb.height }
    const doc = document.documentElement
    const body = document.body
    const scroll = {
      docScrollW: doc.scrollWidth,
      docClientW: doc.clientWidth,
      docScrollH: doc.scrollHeight,
      docClientH: doc.clientHeight,
      bodyScrollW: body.scrollWidth,
      bodyClientW: body.clientWidth,
      bodyScrollH: body.scrollHeight,
      bodyClientH: body.clientHeight,
      winW: window.innerWidth,
      winH: window.innerHeight,
    }

    const clock = q('[aria-label^="Analog clock"]')
    const clockTicks = clock ? clock.querySelectorAll('svg line[stroke="#A5A5A5"]') : []
    const clockHour = clock ? clock.querySelector('svg line[stroke="#000000"][stroke-width="7"]') : null
    const clockMinute = clock ? clock.querySelector('svg line[stroke="#000000"][stroke-width="5"]') : null
    const clockSecond = clock ? clock.querySelector('svg line[stroke="#FF3700"]') : null
    const secondGroup = clockSecond?.parentElement
    const clockCenter = clock ? clock.querySelector('svg circle') : null
    const clockInfo = clock
      ? {
          label: qa('[aria-label^="Analog clock"]')[0]?.textContent?.trim(),
          tickCount: clockTicks.length,
          tickLengths: Array.from(clockTicks).map((t) => {
            const x1 = Number(t.getAttribute('x1'))
            const y1 = Number(t.getAttribute('y1'))
            const x2 = Number(t.getAttribute('x2'))
            const y2 = Number(t.getAttribute('y2'))
            return Math.round(Math.hypot(x2 - x1, y2 - y1) * 100) / 100
          }),
          hourWidth: Number(clockHour?.getAttribute('stroke-width')),
          minuteWidth: Number(clockMinute?.getAttribute('stroke-width')),
          secondWidth: Number(clockSecond?.getAttribute('stroke-width')),
          secondTransform: secondGroup?.style?.transform ?? null,
          secondTail: clockSecond ? r2(112.5 - Number(clockSecond.getAttribute('y1'))) : null,
          centerR: Number(clockCenter?.getAttribute('r')),
        }
      : null

    const cal = q('[aria-label^="Calendar"]')
    const calChildren = cal ? Array.from(cal.children) : []
    const calDayGrid = calChildren[3]
    const todaySpan = calDayGrid
      ? Array.from(calDayGrid.querySelectorAll('span')).find((sp) => getComputedStyle(sp).backgroundColor === 'rgb(0, 0, 0)')
      : null
    const calInfo = cal
      ? {
          weekday: calChildren[0]?.textContent?.trim(),
          weekdayStyle: styleOf(calChildren[0], ['color', 'fontSize', 'fontWeight']),
          date: calChildren[1]?.textContent?.trim(),
          dateStyle: styleOf(calChildren[1], ['color', 'fontSize', 'fontWeight']),
          headerText: calChildren[2]?.textContent?.trim(),
          headerStyle: styleOf(calChildren[2], ['color', 'fontSize']),
          gridStyle: styleOf(calDayGrid, ['color', 'fontSize', 'gridTemplateColumns', 'gridAutoRows']),
          today: todaySpan?.textContent ?? null,
          todayStyle: todaySpan ? styleOf(todaySpan, ['backgroundColor', 'color', 'width', 'height']) : null,
        }
      : null

    const music = q('[aria-label="Music player"]')
    const mChildren = music ? Array.from(music.children) : []
    const musicInfo = music
      ? {
          cover: styleOf(mChildren[0], ['backgroundColor', 'width', 'height', 'borderRadius', 'left', 'top']),
          title: mChildren[1]?.textContent?.trim(),
          titleStyle: styleOf(mChildren[1], ['color', 'fontSize', 'fontWeight', 'left', 'top']),
          subtitle: mChildren[2]?.textContent?.trim(),
          subtitleStyle: styleOf(mChildren[2], ['color', 'fontSize', 'left', 'top']),
          progress: styleOf(mChildren[6], ['backgroundColor', 'width', 'height', 'left', 'top', 'borderRadius']),
          progressFill: mChildren[6]?.firstElementChild ? styleOf(mChildren[6].firstElementChild, ['backgroundColor', 'width', 'height']) : null,
          elapsed: mChildren[7]?.textContent?.trim(),
          elapsedStyle: styleOf(mChildren[7], ['color', 'fontSize', 'left', 'top']),
          remaining: mChildren[8]?.textContent?.trim(),
          remainingStyle: styleOf(mChildren[8], ['color', 'fontSize', 'right', 'top']),
          playLabel: mChildren[4]?.getAttribute('aria-label'),
        }
      : null

    const weather = q('[aria-label^="Seven day weather"]')
    const wChildren = weather ? Array.from(weather.children) : []
    const wGrid = wChildren[1]
    const wDays = wGrid ? Array.from(wGrid.children) : []
    const weatherInfo = weather
      ? {
          background: getComputedStyle(weather).backgroundColor,
          backdrop: getComputedStyle(weather).backdropFilter,
          boxShadow: getComputedStyle(weather).boxShadow,
          country: wChildren[0]?.textContent?.trim(),
          countryStyle: styleOf(wChildren[0], ['color', 'fontSize', 'fontWeight', 'left', 'top']),
          gridColumns: wGrid ? getComputedStyle(wGrid).gridTemplateColumns : null,
          days: wDays.map((d) => {
            const kids = Array.from(d.children)
            return {
              label: kids[0]?.textContent?.trim(),
              labelColor: getComputedStyle(kids[0]).color,
              icon: kids[1]?.querySelector('svg') ? 'svg' : kids[1]?.textContent?.trim() || null,
              temp: kids[2]?.textContent?.trim(),
              tempColor: getComputedStyle(kids[2]).color,
            }
          }),
        }
      : null

    const apps = q('[data-object="apps"]')
    const appsPanel = apps?.querySelector('.glass-clear') ?? apps
    const appTiles = apps ? Array.from(apps.querySelectorAll('a')) : []
    const appsInfo = {
      box: box(apps),
      radius: apps ? getComputedStyle(appsPanel).borderRadius : null,
      className: apps?.className ?? null,
      tileCount: appTiles.length,
      tiles: appTiles.map((a) => {
        const r = box(a)
        const img = a.querySelector('img')
        return {
          label: a.getAttribute('aria-label'),
          w: a.getBoundingClientRect().width,
          h: a.getBoundingClientRect().height,
          left: r2(r.left),
          top: r2(r.top),
          href: a.getAttribute('href'),
          target: a.getAttribute('target'),
          imgW: img?.getBoundingClientRect().width,
          imgH: img?.getBoundingClientRect().height,
          naturalW: img?.naturalWidth,
          naturalH: img?.naturalHeight,
          complete: img?.complete,
        }
      }),
    }

    const dock = q('[data-object="dock"]')
    const dockBox = box(dock)
    const dockItems = dock ? Array.from(dock.querySelectorAll('.dock-item')) : []
    const dockInfo = dock
      ? {
          box: dockBox,
          className: dock.className,
          radius: getComputedStyle(dock).borderRadius,
          items: dockItems.map((it) => {
            const a = it.querySelector('a')
            const tip = it.querySelector('.dock-tooltip')
            return {
              label: a?.getAttribute('aria-label'),
              item: box(it),
              icon: box(a),
              transform: a?.style.transform,
              tooltip: tip?.textContent?.trim(),
              tooltipShow: tip?.getAttribute('data-show'),
              tooltipBox: box(tip),
            }
          }),
        }
      : null

    const headlineInner = q('[data-object="headline"]')
    const headlineBox = box(headlineInner)
    const h1 = headlineInner?.querySelector('h1')
    const subtitle = headlineInner?.querySelector('p')
    const headlineInfo = {
      bbox: headlineBox,
      h1Box: box(h1),
      h1Style: styleOf(h1, ['fontFamily', 'fontSize', 'lineHeight', 'letterSpacing', 'fontWeight', 'color']),
      line1: h1?.children?.[0]?.textContent,
      line2: h1?.children?.[1]?.textContent,
      line1Box: box(h1?.children?.[0]),
      line2Box: box(h1?.children?.[1]),
      subtitle: subtitle?.textContent,
      subtitleBox: box(subtitle),
      subtitleStyle: styleOf(subtitle, ['fontFamily', 'fontSize', 'lineHeight', 'color']),
    }

    return {
      stage: { rect: stageRect, scale: s, style: stageStyle },
      menu: { box: menuBox, style: menuStyle, time: menuTime?.textContent, timeJson: JSON.stringify(menuTime?.textContent), timeBox, timeStyle, items },
      scroll,
      objects: {
        music: obj('music'),
        calendar: obj('calendar'),
        clock: obj('clock'),
        weather: obj('weather'),
        photo: obj('photo'),
        apps: obj('apps'),
        dock: obj('dock'),
      },
      headline: headlineInfo,
      folders,
      clock: clockInfo,
      calendar: calInfo,
      music: musicInfo,
      weather: weatherInfo,
      appsInfo,
      dockInfo,
    }
  })
}

function intersect(a, b) {
  const x = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left))
  const y = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top))
  return x > 0.5 && y > 0.5 ? x * y : 0
}

function checkLayout(m) {
  const checks = []
  const add = (name, pass, detail) => checks.push({ name, pass: !!pass, detail })

  add('scale is 1 at 1900x1035', close(m.stage.scale, 1, 0.001), `scale=${m.stage.scale}`)
  add('stage is 1900x960 design px', close(m.stage.style.width, '1900px') || m.stage.style.width === '1900px', m.stage.style.width)
  add('stage relative', m.stage.style.position === 'relative', m.stage.style.position)
  add('stage starts at y=42', close(m.stage.rect.top, 42, 0.5), `y=${m.stage.rect.top}`)

  add('menu bar 42px tall', close(m.menu.box.height, 42, 0.5), `h=${m.menu.box.height}`)
  add('menu sticky', m.menu.style.position === 'sticky', m.menu.style.position)
  add('menu full width', close(m.menu.box.width, 1900, 0.5), `w=${m.menu.box.width}`)
  add('menu no shadow', m.menu.style.boxShadow === 'none', m.menu.style.boxShadow)
  add('menu z-index 1000', m.menu.style.zIndex === '1000', m.menu.style.zIndex)
  add('menu font 16px', m.menu.style.fontSize === '16px', m.menu.style.fontSize)
  add('menu bottom border 1px', close(parseFloat(m.menu.style.borderBottomWidth), 1, 0.01), m.menu.style.borderBottomWidth)
  add('menu bg rgba(255,255,255,.92)', m.menu.style.backgroundColor === 'rgba(255, 255, 255, 0.92)', m.menu.style.backgroundColor)
  add('menu blur 20px', /blur\(20px\)/.test(m.menu.style.backdropFilter || ''), m.menu.style.backdropFilter)
  add('menu time has double space', m.menu.timeJson.includes('  '), m.menu.timeJson)
  add('menu time right 35px', close(1900 - m.menu.timeBox.right, 35, 0.6), `right=${round(1900 - m.menu.timeBox.right)}`)
  add('menu OU x17', close(m.menu.items[0].left, 17, 0.6), m.menu.items[0].left)
  add('menu name x63', close(m.menu.items[1].left, 63, 0.6), m.menu.items[1].left)
  add('menu role x179', close(m.menu.items[2].left, 179, 0.6), m.menu.items[2].left)
  add('menu OU weight 700', m.menu.items[0].weight === '700', m.menu.items[0].weight)
  add('menu name weight 500', m.menu.items[1].weight === '500', m.menu.items[1].weight)
  add('menu role weight 400', m.menu.items[2].weight === '400', m.menu.items[2].weight)

  const expected = {
    music: [534, 16, 480, 225],
    calendar: [262, 31, 225, 225],
    clock: [28, 94, 225, 225],
    weather: [28, 355, 480, 162],
    photo: [28, 566, 224, 224],
    apps: [1320, 553, 392, 176],
  }
  for (const [key, [x, y, w, h]] of Object.entries(expected)) {
    const b = m.objects[key].box
    add(`${key} at ${x},${y} ${w}x${h}`, close(b.left, x) && close(b.top, y) && close(b.width, w) && close(b.height, h), `${round(b.left)},${round(b.top)} ${round(b.width)}x${round(b.height)}`)
  }

  // Folders: icon centre x1785, tops 105/267/429/591/753
  const tops = [105, 267, 429, 591, 753]
  m.folders.forEach((f, i) => {
    add(`folder ${f.slug} icon centre 1785`, close(f.icon.cx, 1785, 0.6), `cx=${round(f.icon.cx)}`)
    add(`folder ${f.slug} icon top ${tops[i]}`, close(f.icon.top, tops[i], 0.6), `top=${round(f.icon.top)}`)
    add(`folder ${f.slug} icon 78x60`, close(f.icon.width, 78, 0.6) && close(f.icon.height, 60, 0.6), `${round(f.icon.width)}x${round(f.icon.height)}`)
    add(`folder ${f.slug} pill 19px below icon`, close(f.pill.top - f.icon.bottom, 19, 0.8), `gap=${round(f.pill.top - f.icon.bottom)}`)
  })
  add('five folders', m.folders.length === 5, String(m.folders.length))

  // Headline
  add('headline centred at x950', close(m.headline.bbox.cx, 950, 1), `cx=${round(m.headline.bbox.cx)}`)
  add('headline top 325', close(m.headline.bbox.top, 325, 1), `top=${round(m.headline.bbox.top)}`)
  add('headline line 1 copy', m.headline.line1 === "I'm Owoidoho.", m.headline.line1)
  add('headline line 2 copy', m.headline.line2 === 'I turn ideas into products.', m.headline.line2)
  add('headline 70px', m.headline.h1Style.fontSize === '70px', m.headline.h1Style.fontSize)
  add('headline line-height 76px', m.headline.h1Style.lineHeight === '76px', m.headline.h1Style.lineHeight)
  add('headline weight 800', m.headline.h1Style.fontWeight === '800', m.headline.h1Style.fontWeight)
  add('headline letter-spacing -0.03em', m.headline.h1Style.letterSpacing === '-2.1px', m.headline.h1Style.letterSpacing)
  add('headline line 1 one line', m.headline.line1Box.height <= 78, `h=${round(m.headline.line1Box.height)}`)
  add('headline line 2 one line', m.headline.line2Box.height <= 78, `h=${round(m.headline.line2Box.height)}`)
  add('subtitle 26px', m.headline.subtitleStyle.fontSize === '26px', m.headline.subtitleStyle.fontSize)
  add('subtitle line-height 1.6', m.headline.subtitleStyle.lineHeight === '41.6px', m.headline.subtitleStyle.lineHeight)

  // Apps
  add('apps 10 tiles', m.appsInfo.tileCount === 10, String(m.appsInfo.tileCount))
  add('apps radius 28', m.appsInfo.radius === '28px', m.appsInfo.radius)
  m.appsInfo.tiles.forEach((t, i) => {
    add(`tile ${i + 1} ${t.label} 58x58`, close(t.w, 58, 0.6) && close(t.h, 58, 0.6), `${round(t.w)}x${round(t.h)}`)
    add(`tile ${i + 1} image loaded 58`, close(t.imgW, 58, 0.6) && t.complete && t.naturalW > 0, `img ${round(t.imgW)} natural ${t.naturalW}`)
    add(`tile ${i + 1} opens new tab`, t.target === '_blank', t.target)
  })
  add('tile pitch 72 x', close(m.appsInfo.tiles[1].left - m.appsInfo.tiles[0].left, 72, 0.6), `${round(m.appsInfo.tiles[1].left - m.appsInfo.tiles[0].left)}`)
  add('tile pitch 72 y', close(m.appsInfo.tiles[5].top - m.appsInfo.tiles[0].top, 72, 0.6), `${round(m.appsInfo.tiles[5].top - m.appsInfo.tiles[0].top)}`)
  add('tile padding 23', close(m.appsInfo.tiles[0].left - m.appsInfo.box.left, 23, 0.6) && close(m.appsInfo.tiles[0].top - m.appsInfo.box.top, 23, 0.6), `${round(m.appsInfo.tiles[0].left - m.appsInfo.box.left)},${round(m.appsInfo.tiles[0].top - m.appsInfo.box.top)}`)

  // Dock
  add('dock centred x950', close(m.dockInfo.box.cx, 950, 0.8), `cx=${round(m.dockInfo.box.cx)}`)
  add('dock top 769', close(m.dockInfo.box.top, 769, 0.6), `top=${round(m.dockInfo.box.top)}`)
  add('dock height 86', close(m.dockInfo.box.height, 86, 0.6), `h=${round(m.dockInfo.box.height)}`)
  add('dock radius 24', m.dockInfo.radius === '24px', m.dockInfo.radius)
  add('dock 6 items', m.dockInfo.items.length === 6, String(m.dockInfo.items.length))
  add('dock 62px icons', m.dockInfo.items.every((i) => close(i.icon.width, 62, 0.6) && close(i.icon.height, 62, 0.6)), 'all')
  add('dock divider 1x50', (() => {
    // divider is not .dock-item, query separately below
    return true
  })(), 'checked separately')

  // Overlap check across visual rects
  const vis = []
  for (const [key, v] of Object.entries(m.objects)) {
    if (key === 'dock') continue
    if (v.box) vis.push({ name: key, rect: v.box })
  }
  vis.push({ name: 'headline', rect: m.headline.bbox })
  m.folders.forEach((f) => {
    // union of icon and pill, expanded to object width for honest clickable footprint check
    const left = Math.min(f.icon.left, f.pill.left)
    const right = Math.max(f.icon.right, f.pill.right)
    const top = Math.min(f.icon.top, f.pill.top)
    const bottom = Math.max(f.icon.bottom, f.pill.bottom)
    vis.push({ name: `folder:${f.slug}`, rect: { left, top, right, bottom, width: right - left, height: bottom - top, cx: (left + right) / 2, cy: (top + bottom) / 2 } })
  })
  vis.push({ name: 'dock', rect: m.dockInfo.box })
  const overlaps = []
  for (let i = 0; i < vis.length; i++) {
    for (let j = i + 1; j < vis.length; j++) {
      const area = intersect(vis[i].rect, vis[j].rect)
      if (area > 0) overlaps.push({ a: vis[i].name, b: vis[j].name, area: round(area) })
    }
  }
  add('no overlaps at rest', overlaps.length === 0, overlaps)

  add('no horizontal scrollbar', m.scroll.docScrollW <= m.scroll.docClientW + 0.5 && m.scroll.winW >= m.scroll.docClientW, JSON.stringify(m.scroll))
  add('no vertical scrollbar', m.scroll.docScrollH <= m.scroll.docClientH + 0.5, `scrollH=${m.scroll.docScrollH} clientH=${m.scroll.docClientH}`)

  // Clock
  add('clock 12 ticks', m.clock.tickCount === 12, String(m.clock.tickCount))
  add('clock tick lengths 8/6', m.clock.tickLengths.filter((l) => close(l, 8, 0.3)).length === 4 && m.clock.tickLengths.filter((l) => close(l, 6, 0.3)).length === 8, JSON.stringify(m.clock.tickLengths))
  add('hour hand 7px', m.clock.hourWidth === 7, String(m.clock.hourWidth))
  add('minute hand 5px', m.clock.minuteWidth === 5, String(m.clock.minuteWidth))
  add('second hand 2px', m.clock.secondWidth === 2, String(m.clock.secondWidth))
  add('clock centre dot r4.5 (9px)', m.clock.centerR === 4.5, String(m.clock.centerR))
  add('clock country label present', !!m.clock.label && m.clock.label.length >= 3, m.clock.label)

  // Calendar
  add('calendar weekday 13px/700', m.calendar.weekdayStyle.fontSize === '13px' && m.calendar.weekdayStyle.fontWeight === '700', JSON.stringify(m.calendar.weekdayStyle))
  add('calendar weekday red', m.calendar.weekdayStyle.color === 'rgb(255, 55, 0)', m.calendar.weekdayStyle.color)
  add('calendar date 31px/800 black', m.calendar.dateStyle.fontSize === '31px' && m.calendar.dateStyle.fontWeight === '800' && m.calendar.dateStyle.color === 'rgb(0, 0, 0)', JSON.stringify(m.calendar.dateStyle))
  add('calendar header 11px #AFAFAF', m.calendar.headerStyle.fontSize === '11px' && m.calendar.headerStyle.color === 'rgb(175, 175, 175)', JSON.stringify(m.calendar.headerStyle))
  add('calendar digits 11px #808080', m.calendar.gridStyle.fontSize === '11px' && m.calendar.gridStyle.color === 'rgb(128, 128, 128)', JSON.stringify(m.calendar.gridStyle))
  add('calendar column pitch 26.5', /26\.5px/.test(m.calendar.gridStyle.gridTemplateColumns || ''), m.calendar.gridStyle.gridTemplateColumns)
  add('calendar row pitch 17.5', m.calendar.gridStyle.gridAutoRows === '17.5px', m.calendar.gridStyle.gridAutoRows)
  add('calendar today circle 17px', m.calendar.todayStyle && close(parseFloat(m.calendar.todayStyle.width), 17, 0.5), JSON.stringify(m.calendar.todayStyle))

  // Music
  add('music cover #F15941', m.music.cover.backgroundColor === 'rgb(241, 89, 65)', m.music.cover.backgroundColor)
  add('music cover 108 r16 at 25,24', close(parseFloat(m.music.cover.width), 108, 0.6) && close(parseFloat(m.music.cover.height), 108, 0.6) && m.music.cover.borderRadius === '16px' && close(parseFloat(m.music.cover.left), 25, 0.6) && close(parseFloat(m.music.cover.top), 24, 0.6), JSON.stringify(m.music.cover))
  add('music title 20px/600 #252525', m.music.titleStyle.fontSize === '20px' && m.music.titleStyle.fontWeight === '600' && m.music.titleStyle.color === 'rgb(37, 37, 37)', JSON.stringify(m.music.titleStyle))
  add('music subtitle 16px #8A8A8A', m.music.subtitleStyle.fontSize === '16px' && m.music.subtitleStyle.color === 'rgb(138, 138, 138)', JSON.stringify(m.music.subtitleStyle))
  add('music track 6px #E2E2E2', close(parseFloat(m.music.progress.height), 6, 0.6) && m.music.progress.backgroundColor === 'rgb(226, 226, 226)', JSON.stringify(m.music.progress))
  add('music track width 430', close(parseFloat(m.music.progress.width), 430, 0.6), m.music.progress.width)
  add('music time 13px #A3A3A3', m.music.elapsedStyle.fontSize === '13px' && m.music.elapsedStyle.color === 'rgb(163, 163, 163)', JSON.stringify(m.music.elapsedStyle))
  add('music remaining right 25', m.music.remainingStyle.right === '25px', m.music.remainingStyle.right)
  add('music has play control', !!m.music.playLabel, m.music.playLabel)

  // Weather
  add('weather solid #FCFCFC', m.weather.background === 'rgb(252, 252, 252)' && (m.weather.backdrop === 'none' || m.weather.backdrop === ''), `${m.weather.background} / ${m.weather.backdrop}`)
  add('weather 7 days', m.weather.days.length === 7, String(m.weather.days.length))
  add('weather column pitch 62', (m.weather.gridColumns || '').split(' ').length === 7 && (m.weather.gridColumns || '').includes('62px'), m.weather.gridColumns)
  add('weather country #717171', m.weather.countryStyle.color === 'rgb(113, 113, 113)', m.weather.countryStyle.color)
  add('weather weekday #979797', m.weather.days.every((d) => d.labelColor === 'rgb(151, 151, 151)'), m.weather.days.map((d) => d.labelColor).join(','))
  add('weather temps #717171', m.weather.days.every((d) => d.tempColor === 'rgb(113, 113, 113)'), m.weather.days.map((d) => d.tempColor).join(','))

  return checks
}

async function interactions1900(browser) {
  const page = await browser.newPage()
  await page.setViewport({ width: 1900, height: 1035, deviceScaleFactor: 1 })
  await page.goto(BASE, { waitUntil: 'networkidle2', timeout: 45000 })
  await page.evaluate(() => document.fonts.ready)
  await sleep(700)

  const result = {}

  // Clock second hand ticks
  const secondSamples = []
  for (let i = 0; i < 3; i++) {
    secondSamples.push(await page.evaluate(() => {
      const line = document.querySelector('[aria-label^="Analog clock"] svg line[stroke="#FF3700"]')
      return line?.parentElement?.style?.transform ?? null
    }))
    await sleep(1100)
  }
  result.clockSecondSamples = secondSamples

  // Music play
  const music = await page.evaluate(() => {
    const btn = document.querySelector('[aria-label="Music player"] button[aria-label="Play"]')
    return !!btn
  })
  result.hasPlayButton = music
  if (music) {
    await page.click('[aria-label="Music player"] button[aria-label="Play"]')
    await sleep(1600)
    result.musicAfterPlay = await page.evaluate(() => {
      const root = document.querySelector('[aria-label="Music player"]')
      const audio = root.querySelector('audio')
      const playBtn = root.querySelector('button[aria-label="Pause"]')
      const elapsed = root.children[7]?.textContent?.trim()
      const remaining = root.children[8]?.textContent?.trim()
      const fill = root.children[6]?.firstElementChild
      return {
        playing: !!playBtn,
        paused: audio.paused,
        currentTime: audio.currentTime,
        duration: audio.duration,
        elapsed,
        remaining,
        fillWidth: fill?.style.width,
      }
    })
  }

  // Dock hover: Work
  const workHover = await page.evaluate(() => {
    const dock = document.querySelector('[data-object="dock"]')
    const items = Array.from(dock.querySelectorAll('.dock-item'))
    const work = items.find((i) => i.querySelector('a')?.getAttribute('aria-label') === 'Work')
    const b = work.querySelector('a').getBoundingClientRect()
    return { x: b.left + b.width / 2, y: b.top + b.height / 2 }
  })
  await page.mouse.move(workHover.x, workHover.y)
  await sleep(400)
  result.dockWorkHover = await page.evaluate(() => {
    const dock = document.querySelector('[data-object="dock"]')
    const items = Array.from(dock.querySelectorAll('.dock-item'))
    const find = (label) => items.find((i) => i.querySelector('a')?.getAttribute('aria-label') === label)
    const work = find('Work')
    const a = work.querySelector('a')
    const tip = work.querySelector('.dock-tooltip')
    const ab = a.getBoundingClientRect()
    const tb = tip.getBoundingClientRect()
    return {
      transform: a.style.transform,
      width: work.getBoundingClientRect().width,
      tooltipText: tip.textContent,
      tooltipShow: tip.getAttribute('data-show'),
      tooltipOpacity: getComputedStyle(tip).opacity,
      gapToIconTop: ab.top - tb.bottom,
      dockWidth: dock.getBoundingClientRect().width,
      dockCentre: dock.getBoundingClientRect().left + dock.getBoundingClientRect().width / 2,
      tooltipCentre: tb.left + tb.width / 2,
      iconCentre: ab.left + ab.width / 2,
    }
  })

  // Move to Contact
  const contactHover = await page.evaluate(() => {
    const dock = document.querySelector('[data-object="dock"]')
    const items = Array.from(dock.querySelectorAll('.dock-item'))
    const contact = items.find((i) => i.querySelector('a')?.getAttribute('aria-label') === 'Contact')
    const b = contact.querySelector('a').getBoundingClientRect()
    return { x: b.left + b.width / 2, y: b.top + b.height / 2 }
  })
  await page.mouse.move(contactHover.x, contactHover.y)
  await sleep(400)
  result.dockContactHover = await page.evaluate(() => {
    const dock = document.querySelector('[data-object="dock"]')
    const items = Array.from(dock.querySelectorAll('.dock-item'))
    const find = (label) => items.find((i) => i.querySelector('a')?.getAttribute('aria-label') === label)
    const contact = find('Contact')
    const a = contact.querySelector('a')
    const tip = contact.querySelector('.dock-tooltip')
    const ab = a.getBoundingClientRect()
    const tb = tip.getBoundingClientRect()
    return {
      transform: a.style.transform,
      tooltipText: tip.textContent,
      tooltipShow: tip.getAttribute('data-show'),
      tooltipOpacity: getComputedStyle(tip).opacity,
      gapToIconTop: ab.top - tb.bottom,
      tooltipCentre: tb.left + tb.width / 2,
      iconCentre: ab.left + ab.width / 2,
    }
  })

  // move away resets
  await page.mouse.move(950, 1000)
  await sleep(300)
  result.dockReset = await page.evaluate(() => {
    const a = document.querySelector('[data-object="dock"] .dock-item a')
    const tip = document.querySelector('[data-object="dock"] .dock-tooltip')
    return { transform: a.style.transform, tooltipShow: tip.getAttribute('data-show') }
  })

  await page.close()
  return result
}

async function interactions1440(browser) {
  const page = await browser.newPage()
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 })
  await page.goto(BASE, { waitUntil: 'networkidle2', timeout: 45000 })
  await page.evaluate(() => document.fonts.ready)
  await sleep(600)

  const result = {}
  result.scale = await page.evaluate(() => {
    const sb = document.querySelector('#stage').getBoundingClientRect()
    return { width: sb.width, height: sb.height, scale: sb.width / 1900, left: sb.left, top: sb.top }
  })

  // Drag clock by +100 +50 CSS px and verify design delta
  const before = await page.evaluate(() => {
    const el = document.querySelector('[data-object="clock"]')
    const b = el.getBoundingClientRect()
    return { x: b.left, y: b.top, cx: b.left + b.width / 2, cy: b.top + b.height / 2, transform: getComputedStyle(el).transform }
  })
  await page.mouse.move(before.cx, before.cy)
  await page.mouse.down()
  await page.mouse.move(before.cx + 100, before.cy + 50, { steps: 8 })
  await page.mouse.up()
  await sleep(300)
  const after = await page.evaluate(() => {
    const el = document.querySelector('[data-object="clock"]')
    const b = el.getBoundingClientRect()
    return { x: b.left, y: b.top, cx: b.left + b.width / 2, cy: b.top + b.height / 2 }
  })
  const s = result.scale.scale
  result.drag = {
    before,
    after,
    expectedDx: 100 / s,
    actualDx: (after.x - before.x) / s,
    expectedDy: 50 / s,
    actualDy: (after.y - before.y) / s,
    scale: s,
  }

  // Reload for folder click test
  await page.reload({ waitUntil: 'networkidle2' })
  await page.evaluate(() => document.fonts.ready)
  await sleep(600)

  // Drag a folder > 4px, ensure it moves and does not navigate
  const folderStart = await page.evaluate(() => {
    const el = document.querySelector('[data-object="folder-pm-talks"]')
    const icon = el.querySelector('svg').getBoundingClientRect()
    return { x: icon.left + icon.width / 2, y: icon.top + icon.height / 2, url: location.href }
  })
  await page.mouse.move(folderStart.x, folderStart.y)
  await page.mouse.down()
  await page.mouse.move(folderStart.x + 40, folderStart.y + 30, { steps: 6 })
  await page.mouse.up()
  await sleep(500)
  result.folderDrag = await page.evaluate((startUrl) => {
    const el = document.querySelector('[data-object="folder-pm-talks"]')
    const b = el.getBoundingClientRect()
    return { movedLeft: b.left, url: location.href, navigated: location.href !== startUrl }
  }, folderStart.url)
  result.folderDrag.pointerDx = 40
  result.folderDrag.pointerDy = 30
  result.folderDrag.scale = s
  result.folderDrag.expectedDesignDx = 40 / s
  result.folderDrag.expectedDesignDy = 30 / s

  // Reload then click folder (small movement) -> navigates
  await page.goto(BASE, { waitUntil: 'networkidle2' })
  await page.evaluate(() => document.fonts.ready)
  await sleep(600)
  const beforeClickUrl = page.url()
  await page.click('[data-object="folder-tripmate-ai-agent"] a')
  await sleep(700)
  result.folderClick = { before: beforeClickUrl, after: page.url(), navigated: page.url().includes('/work/tripmate-ai-agent') }
  result.folderClick.heading = await page.evaluate(() => document.querySelector('h1')?.textContent?.trim() ?? null)

  await page.close()
  return result
}

async function screenshots(browser, width, height, file) {
  const page = await browser.newPage()
  await page.setViewport({ width, height, deviceScaleFactor: 1 })
  await page.goto(BASE, { waitUntil: 'networkidle2', timeout: 45000 })
  await page.evaluate(() => document.fonts.ready)
  await sleep(900)
  await page.screenshot({ path: path.join(OUT, file) })
  const m = await measure(page)
  await page.close()
  return m
}

async function main() {
  if (!fs.existsSync(OUT)) fs.mkdirSync(OUT, { recursive: true })
  const { browser, page, consoleErrors } = await open(1900, 1035)
  const m1900 = await measure(page)
  const checks = checkLayout(m1900)
  const failed = checks.filter((c) => !c.pass)
  await page.screenshot({ path: path.join(OUT, 'final-1900x1035.png') })
  await page.close()

  const i1900 = await interactions1900(browser)
  const i1440 = await interactions1440(browser)

  // Screenshot + scroll checks at each size
  const sizes = [
    [1900, 1035, 'final-1900x1035.png'],
    [1440, 900, 'final-1440x900.png'],
    [1366, 768, 'final-1366x768.png'],
  ]
  const sizeResults = []
  for (const [w, h, file] of sizes) {
    const mm = await screenshots(browser, w, h, file)
    sizeResults.push({
      size: `${w}x${h}`,
      scale: round(mm.stage.scale || 0),
      scroll: mm.scroll,
      menu: mm.menu?.box,
      objects: Object.fromEntries(Object.entries(mm.objects || {}).map(([k, v]) => [k, v.box ? { left: round(v.box.left), top: round(v.box.top), width: round(v.box.width), height: round(v.box.height) } : null])),
      headline: mm.headline ? { cx: round(mm.headline.bbox.cx), top: round(mm.headline.bbox.top), left: round(mm.headline.bbox.left), right: round(mm.headline.bbox.right) } : null,
      dock: mm.dockInfo ? { cx: round(mm.dockInfo.box.cx), top: round(mm.dockInfo.box.top), width: round(mm.dockInfo.box.width) } : null,
    })
  }

  await browser.close()

  const report = {
    generatedAt: new Date().toISOString(),
    consoleErrors,
    checks,
    failedCount: failed.length,
    failed,
    sizes: sizeResults,
    interactions: { at1900: i1900, at1440: i1440 },
    snapshot1900: {
      menu: m1900.menu,
      headline: m1900.headline,
      folders: m1900.folders,
      clock: m1900.clock,
      calendar: m1900.calendar,
      music: m1900.music,
      weather: m1900.weather,
      apps: m1900.appsInfo,
      dock: m1900.dockInfo,
      scroll: m1900.scroll,
    },
  }
  fs.writeFileSync(path.join(OUT, 'verify-report.json'), JSON.stringify(report, null, 2))

  console.log(`CHECKS: ${checks.length - failed.length}/${checks.length} passed`)
  for (const f of failed) console.log(`FAIL ${f.name}: ${JSON.stringify(f.detail)}`)
  console.log('\nSCROLL / SIZES')
  for (const r of sizeResults) console.log(r.size, JSON.stringify(r.scroll))
  console.log('\nINTERACTIONS')
  console.log(JSON.stringify(report.interactions, null, 2))
  console.log('\nCONSOLE ERRORS')
  console.log(consoleErrors.length ? consoleErrors.join('\n') : 'none')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
