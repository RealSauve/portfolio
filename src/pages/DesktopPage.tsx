import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import MenuBar from '../components/MenuBar'
import ClockWidget from '../components/ClockWidget'
import CalendarWidget from '../components/CalendarWidget'
import MusicPlayerWidget from '../components/MusicPlayerWidget'
import WeatherWidget from '../components/WeatherWidget'
import PhotoTile from '../components/PhotoTile'
import Headline from '../components/Headline'
import AppCluster from '../components/AppCluster'
import Dock, { DOCK_BASE_WIDTH } from '../components/Dock'
import ImpactfulInitiatives from '../components/ImpactfulInitiatives'
import CaseStudies from '../sections/CaseStudies/CaseStudies'
import UiUxProjects from '../sections/UiUxProjects/UiUxProjects'
import AskMe from '../sections/AskMe/AskMe'
import Footer from '../components/Footer'
import BookingModal from '../components/BookingModal'
import SwapRow from '../components/SwapRow'
import FitBox from '../components/FitBox'
import { openBooking } from '../lib/booking'
import { hero, heroToCaseStudySlug, projects } from '../lib/content'

type Pos = { x: number; y: number }

const STAGE_W = 1900
const STAGE_H = 960
const MENU_H = 28
const MIN_SCALE = 0.55
const MAX_SCALE = 1.2

/* Scroll-then-stick dock: 86px is the dock's unscaled height (see .dock in index.css). */
const DOCK_HEIGHT = 86
const DOCK_GAP = 80
/* Original dock position inside the 1900x960 stage: top 769px, so 105px of clear stage below it. */
const DOCK_STAGE_TOP = 769
const DOCK_STAGE_GAP = STAGE_H - DOCK_STAGE_TOP - DOCK_HEIGHT
const DOCK_TOP_DESKTOP = MENU_H + 16
const DOCK_TOP_MOBILE = MENU_H + 12

function computeScale() {
  return Math.min(MAX_SCALE, Math.max(MIN_SCALE, Math.min(window.innerWidth / STAGE_W, (window.innerHeight - MENU_H) / STAGE_H)))
}

export function FolderIcon() {
  return (
    <svg width="78" height="60" viewBox="0 0 78 60" fill="none" aria-hidden="true" style={{ filter: 'drop-shadow(0 2px 4px rgba(0,60,120,.15))' }}>
      <defs>
        <linearGradient id="folder-tab" x1="0" y1="0" x2="0" y2="9" gradientUnits="userSpaceOnUse">
          <stop stopColor="#93DDFF" />
          <stop offset="1" stopColor="#93DDFF" />
        </linearGradient>
        <linearGradient id="folder-body" x1="0" y1="9" x2="0" y2="60" gradientUnits="userSpaceOnUse">
          <stop stopColor="#6ACCF9" />
          <stop offset="0.6" stopColor="#7BD4FB" />
          <stop offset="1" stopColor="#72C7ED" />
        </linearGradient>
      </defs>
      <path
        d="M0 6C0 2.686 2.686 0 6 0H22.9c1.13 0 2.193.52 2.893 1.41L29.6 5.9H0V6Z"
        fill="url(#folder-tab)"
      />
      <path
        d="M0 15C0 11.686 2.686 9 6 9H72C75.314 9 78 11.686 78 15V54C78 57.314 75.314 60 72 60H6C2.686 60 0 57.314 0 54V15Z"
        fill="url(#folder-body)"
      />
      <path d="M1 9.6H77" stroke="rgba(255,255,255,.62)" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  )
}

function Draggable({
  id,
  label,
  pos,
  setPos,
  z,
  onLift,
  scaleRef,
  children,
  className = '',
  style,
}: {
  id: string
  label: string
  pos: Pos
  setPos: (id: string, pos: Pos) => void
  z: number
  onLift: (id: string) => void
  scaleRef: React.MutableRefObject<number>
  children: ReactNode
  className?: string
  style?: CSSProperties
}) {
  const [dragging, setDragging] = useState(false)
  const start = useRef<{ px: number; py: number; x: number; y: number } | null>(null)

  const moveWithKeys = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return
    const step = e.shiftKey ? 1 : 10
    let dx = 0
    let dy = 0
    if (e.key === 'ArrowLeft') dx = -step
    else if (e.key === 'ArrowRight') dx = step
    else if (e.key === 'ArrowUp') dy = -step
    else if (e.key === 'ArrowDown') dy = step
    if (!dx && !dy) return
    e.preventDefault()
    onLift(id)
    setPos(id, { x: pos.x + dx, y: pos.y + dy })
  }

  return (
    <div
      data-object={label}
      className={`stage-object ${className}`}
      style={{ left: pos.x, top: pos.y, zIndex: z, ...style }}
      tabIndex={0}
      role="group"
      aria-label={`${label} widget. Use arrow keys to move.`}
      aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight"
      onKeyDown={moveWithKeys}
      onPointerDown={(e) => {
        if (e.button !== 0) return
        const target = e.target as HTMLElement
        if (target.closest('a, button, input, audio, [data-no-drag]')) {
          onLift(id)
          return
        }
        e.preventDefault()
        onLift(id)
        setDragging(true)
        start.current = { px: e.clientX, py: e.clientY, x: pos.x, y: pos.y }
        e.currentTarget.setPointerCapture(e.pointerId)
      }}
      onPointerMove={(e) => {
        if (!start.current) return
        const s = scaleRef.current || 1
        const dx = (e.clientX - start.current.px) / s
        const dy = (e.clientY - start.current.py) / s
        setPos(id, { x: start.current.x + dx, y: start.current.y + dy })
      }}
      onPointerUp={(e) => {
        start.current = null
        setDragging(false)
        if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId)
      }}
      onPointerCancel={() => {
        start.current = null
        setDragging(false)
      }}
    >
      <div
        className={dragging ? 'drag-surface dragging-lift' : 'drag-surface'}
        style={{
          transform: dragging ? 'scale(1.02)' : undefined,
          transition: dragging ? 'none' : 'transform 120ms ease',
        }}
      >
        {children}
      </div>
    </div>
  )
}

function scrollToCaseStudy(heroSlug: string) {
  const mapped = heroToCaseStudySlug[heroSlug]
  if (!mapped) return false
  const el = document.getElementById(`case-study-${mapped}`)
  if (!el) return false
  const styles = window.getComputedStyle(el)
  const stickyTop = Number.parseFloat(styles.top) || 16
  const top = el.getBoundingClientRect().top + window.scrollY - stickyTop
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: Math.max(0, top), behavior: reduced ? 'auto' : 'smooth' })
  return true
}

function FolderDraggable({
  project,
  pos,
  setPos,
  z,
  onLift,
  scaleRef,
}: {
  project: { label: string; slug: string }
  pos: Pos
  setPos: (id: string, pos: Pos) => void
  z: number
  onLift: (id: string) => void
  scaleRef: React.MutableRefObject<number>
}) {
  const [dragging, setDragging] = useState(false)
  const [pressed, setPressed] = useState(false)
  const start = useRef<{ px: number; py: number; x: number; y: number } | null>(null)
  const moved = useRef(false)
  const suppressClick = useRef(false)
  const captured = useRef(false)
  const mappedCaseStudy = heroToCaseStudySlug[project.slug]
  const href = mappedCaseStudy ? `#case-study-${mappedCaseStudy}` : `/work/${project.slug}`
  const id = `folder-${project.slug}`

  const moveWithKeys = (e: React.KeyboardEvent<HTMLAnchorElement>) => {
    const step = e.shiftKey ? 1 : 10
    let dx = 0
    let dy = 0
    if (e.key === 'ArrowLeft') dx = -step
    else if (e.key === 'ArrowRight') dx = step
    else if (e.key === 'ArrowUp') dy = -step
    else if (e.key === 'ArrowDown') dy = step
    if (!dx && !dy) return
    e.preventDefault()
    onLift(id)
    setPos(id, { x: pos.x + dx, y: pos.y + dy })
  }

  return (
    <div
      data-object={`folder-${project.slug}`}
      className="stage-object"
      style={{ left: pos.x, top: pos.y, zIndex: z, width: 120, cursor: dragging ? 'grabbing' : 'grab' }}
      onPointerDown={(e) => {
        if (e.button !== 0) return
        onLift(id)
        setPressed(true)
        suppressClick.current = false
        moved.current = false
        captured.current = false
        start.current = { px: e.clientX, py: e.clientY, x: pos.x, y: pos.y }
      }}
      onPointerMove={(e) => {
        if (!start.current) return
        const s = scaleRef.current || 1
        const dx = e.clientX - start.current.px
        const dy = e.clientY - start.current.py
        if (!moved.current && Math.hypot(dx, dy) > 4) {
          moved.current = true
          captured.current = true
          setDragging(true)
          // Capture only once a real drag starts, so a plain click still
          // reaches the anchor and navigates to the case study.
          e.currentTarget.setPointerCapture(e.pointerId)
        }
        if (moved.current) {
          setPos(id, { x: start.current.x + dx / s, y: start.current.y + dy / s })
        }
      }}
      onPointerUp={(e) => {
        setPressed(false)
        setDragging(false)
        if (moved.current) suppressClick.current = true
        start.current = null
        if (captured.current && e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId)
        }
        captured.current = false
      }}
      onPointerCancel={() => {
        setPressed(false)
        setDragging(false)
        start.current = null
        captured.current = false
      }}
    >
      <div
        className={dragging ? 'drag-surface dragging-lift' : 'drag-surface'}
        style={{
          transform: dragging ? 'scale(1.02)' : undefined,
          transition: dragging ? 'none' : 'transform 120ms ease',
        }}
      >
        <a
          href={href}
          className="folder-link"
          draggable={false}
          aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight"
          onKeyDown={moveWithKeys}
          onClick={(e) => {
            if (suppressClick.current) {
              e.preventDefault()
              e.stopPropagation()
              suppressClick.current = false
              return
            }
            if (scrollToCaseStudy(project.slug)) {
              e.preventDefault()
            }
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <FolderIcon />
          </div>
          <div style={{ height: 19 }} />
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <span className="folder-pill" data-pressed={pressed ? 'true' : 'false'}>
              {project.label}
            </span>
          </div>
        </a>
      </div>
    </div>
  )
}

export default function DesktopPage() {
  const location = useLocation()
  const [narrow, setNarrow] = useState(() => window.innerWidth < 640)
  const [scale, setScale] = useState(computeScale)
  const scaleRef = useRef(scale)
  const zCounter = useRef(100)
  const [zMap, setZMap] = useState<Record<string, number>>({})
  const [viewportWidth, setViewportWidth] = useState(() => window.innerWidth)
  const heroRef = useRef<HTMLDivElement | null>(null)
  const stageRef = useRef<HTMLDivElement | null>(null)
  const [dockLift, setDockLift] = useState(0)

  const initial: Record<string, Pos> = {
    music: { x: 534, y: 16 },
    calendar: { x: 262, y: 31 },
    clock: { x: 28, y: 94 },
    weather: { x: 28, y: 355 },
    photo: { x: 28, y: 566 },
    apps: { x: 1320, y: 553 },
    'folder-tripmate-ai-agent': { x: 1725, y: 105 },
    'folder-pm-talks': { x: 1725, y: 267 },
    'folder-tickets-mgmt': { x: 1725, y: 429 },
    'folder-hesed-v2': { x: 1725, y: 591 },
    'folder-my-portfolio': { x: 1725, y: 753 },
  }

  const [positions, setPositions] = useState<Record<string, Pos>>(initial)

  const lift = (id: string) => {
    zCounter.current = Math.min(999, zCounter.current + 1)
    setZMap((prev) => ({ ...prev, [id]: zCounter.current }))
  }

  const setPos = (id: string, pos: Pos) => {
    setPositions((prev) => ({ ...prev, [id]: pos }))
  }

  useEffect(() => {
    const update = () => {
      const s = computeScale()
      scaleRef.current = s
      setScale(s)
      setNarrow(window.innerWidth < 640)
      setViewportWidth(window.innerWidth)
    }
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  useEffect(() => {
    if (!location.hash) return
    const id = location.hash.slice(1)
    const t = window.setTimeout(() => {
      const el = document.getElementById(id)
      if (!el) return
      if (id.startsWith('case-study-')) {
        const styles = window.getComputedStyle(el)
        const stickyTop = Number.parseFloat(styles.top) || 16
        const top = el.getBoundingClientRect().top + window.scrollY - stickyTop
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        window.scrollTo({ top: Math.max(0, top), behavior: reduced ? 'auto' : 'smooth' })
      } else {
        el.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
      }
    }, 60)
    return () => window.clearTimeout(t)
  }, [location.hash])

  /*
   * The dock is a page-level sticky element rendered after the hero, so it can
   * stay pinned past the hero's height. Its visual "lift" places it at the
   * bottom of the first viewport on load; only the offset changes between
   * screens, while the sticky handoff itself stays pure CSS.
   */
  // Phones: a compact dock (about 48px icons) that still fits small screens.
  const dockScale = narrow ? Math.min(0.78, (viewportWidth - 24) / DOCK_BASE_WIDTH) : scale

  useLayoutEffect(() => {
    const hero = heroRef.current
    if (!hero || narrow) return
    const measure = () => {
      const rect = hero.getBoundingClientRect()
      const heroBottom = rect.bottom + window.scrollY
      // On the desktop stage the dock returns to its exact original composition
      // slot (105 scaled px above the stage bottom). On mobile it sits above the
      // bottom of the first viewport.
      const stage = stageRef.current
      const anchorBottom = narrow || !stage
        ? window.innerHeight - DOCK_GAP
        : stage.getBoundingClientRect().bottom + window.scrollY - DOCK_STAGE_GAP * scale
      setDockLift(heroBottom - anchorBottom + DOCK_HEIGHT * dockScale)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(hero)
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [narrow, scale, dockScale])

  const dockTop = (narrow ? DOCK_TOP_MOBILE : DOCK_TOP_DESKTOP) + dockLift

  return (
    <div id="home" style={{ minHeight: '100dvh', background: '#FAFAFA' }}>
      <MenuBar />

      <div ref={heroRef}>
      {!narrow && (
        <div className="stage-viewport" style={{ '--s': scale } as CSSProperties}>
          <div ref={stageRef} className="stage-shell" style={{ width: STAGE_W * scale, height: STAGE_H * scale }}>
            <div className="stage" id="stage" style={{ transform: `scale(${scale})` }}>
              <Draggable id="music" label="music" pos={positions.music} setPos={setPos} z={zMap.music ?? 10} onLift={lift} scaleRef={scaleRef}>
                <MusicPlayerWidget />
              </Draggable>

              <Draggable id="calendar" label="calendar" pos={positions.calendar} setPos={setPos} z={zMap.calendar ?? 10} onLift={lift} scaleRef={scaleRef}>
                <CalendarWidget />
              </Draggable>

              <Draggable id="clock" label="clock" pos={positions.clock} setPos={setPos} z={zMap.clock ?? 10} onLift={lift} scaleRef={scaleRef}>
                <ClockWidget />
              </Draggable>

              <Draggable id="weather" label="weather" pos={positions.weather} setPos={setPos} z={zMap.weather ?? 10} onLift={lift} scaleRef={scaleRef}>
                <WeatherWidget />
              </Draggable>

              <Draggable id="photo" label="photo" pos={positions.photo} setPos={setPos} z={zMap.photo ?? 10} onLift={lift} scaleRef={scaleRef}>
                <PhotoTile />
              </Draggable>

              <div
                className="stage-object"
                style={{ left: 500, top: 325, width: 900, zIndex: 1, pointerEvents: 'none' }}
              >
                <Headline />
              </div>

              {projects.map((project) => {
                const id = `folder-${project.slug}`
                return (
                  <FolderDraggable
                    key={project.slug}
                    project={project}
                    pos={positions[id]}
                    setPos={setPos}
                    z={zMap[id] ?? 20}
                    onLift={lift}
                    scaleRef={scaleRef}
                  />
                )
              })}

              <Draggable id="apps" label="apps" pos={positions.apps} setPos={setPos} z={zMap.apps ?? 30} onLift={lift} scaleRef={scaleRef}>
                <AppCluster />
              </Draggable>
            </div>
          </div>
        </div>
      )}

      {narrow && (
        <main className="mobile-layout m-hero">
          <Headline compact className="m-hero__headline" />

          <SwapRow
            className="m-hero__pair"
            items={[
              {
                id: 'calendar',
                label: 'Calendar',
                node: (
                  <div className="m-hero__book">
                    <div
                      className="m-hero__book-card"
                      onClick={(e) => {
                        // The date buttons inside already open it; any other tap on the card does too.
                        if (!(e.target as HTMLElement).closest('button, [role="button"]')) openBooking()
                      }}
                    >
                      <FitBox width={225} height={225}>
                        <CalendarWidget />
                      </FitBox>
                    </div>
                    <button type="button" className="m-hero__book-hint" onClick={openBooking} aria-haspopup="dialog">
                      {hero.booking.tapHint}
                    </button>
                  </div>
                ),
              },
              {
                id: 'photo',
                label: 'Photo',
                node: (
                  <FitBox width={225} height={225}>
                    <PhotoTile />
                  </FitBox>
                ),
              },
            ]}
          />

          <section aria-labelledby="m-projects" className="m-hero__projects">
            <p id="m-projects" className="m-hero__label">Projects</p>
            <p className="m-hero__hint">{hero.mobile.moveHint}</p>
            <SwapRow
              className="m-hero__folders"
              items={projects.map((project) => {
                const mappedCaseStudy = heroToCaseStudySlug[project.slug]
                const href = mappedCaseStudy ? `#case-study-${mappedCaseStudy}` : `/work/${project.slug}`
                return {
                  id: project.slug,
                  node: (
                    <a
                      href={href}
                      draggable={false}
                      aria-keyshortcuts="ArrowLeft ArrowRight"
                      className="folder-link m-hero__folder"
                      onClick={(e) => {
                        if (scrollToCaseStudy(project.slug)) e.preventDefault()
                      }}
                    >
                      <span className="m-hero__folder-icon">
                        <FolderIcon />
                      </span>
                      <span className="m-hero__folder-name">{project.label}</span>
                    </a>
                  ),
                }
              })}
            />
          </section>

          <FitBox width={480} height={225}>
            <MusicPlayerWidget />
          </FitBox>
          <FitBox width={480} height={162}>
            <WeatherWidget />
          </FitBox>
          <FitBox width={392} height={176} className="m-hero__apps">
            <AppCluster />
          </FitBox>
        </main>
      )}
      </div>

      {/* Phones: the dock is fixed to the bottom of the screen, within thumb reach. */}
      {narrow && (
        <div className="m-dock">
          <Dock scale={dockScale} style={{ transform: `scale(${dockScale})`, transformOrigin: 'bottom center' }} />
        </div>
      )}

      {/* Page-level sticky dock: lives outside the hero (and outside every transformed
          stage), so it can stay pinned over the content below. */}
      {!narrow && (
      <div
        className="flex justify-center"
        style={{
          position: 'sticky',
          top: dockTop,
          zIndex: 50,
          height: 0,
        }}
      >
        <Dock
          scale={dockScale}
          style={{
            transform: `translateY(${-dockLift}px) scale(${dockScale})`,
            transformOrigin: 'top center',
          }}
        />
      </div>
      )}

      <ImpactfulInitiatives />
      <CaseStudies />
      <UiUxProjects />
      <AskMe />
      <Footer />
      <BookingModal />
    </div>
  )
}
