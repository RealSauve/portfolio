import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import data from '../../data/ui-ux-projects.json'
import ProjectCard from './ProjectCard'
import { useSwipeTrack } from './useSwipeTrack'

export type UiUxProject = {
  order: number
  slug: string
  name: string
  role: string
  body: string
  href: string
  chips: { text: string; x: number; y: number; dot: string; tone: 'light' | 'dark' }[]
  image: {
    src: string
    alt: string
    objectPosition?: string
  }
}

type UiUxProjectsData = {
  section: {
    id: string
    heading: string
  }
  projects: UiUxProject[]
}

const uiux = data as UiUxProjectsData

/** Cards visible at once on wide screens; the rest wait off to the side. */
const VISIBLE = 3
const DESKTOP_QUERY = '(min-width: 1024px)'

function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(DESKTOP_QUERY).matches,
  )
  useEffect(() => {
    const mq = window.matchMedia(DESKTOP_QUERY)
    const onChange = () => setIsDesktop(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return isDesktop
}

export default function UiUxProjects() {
  const projects = [...uiux.projects].sort((a, b) => a.order - b.order)
  const count = projects.length
  const maxStart = Math.max(0, count - VISIBLE)

  const isDesktop = useIsDesktop()
  const [active, setActive] = useState(0)
  const [start, setStart] = useState(0)
  const trackRef = useRef<HTMLUListElement>(null)

  /** Activate a card. On desktop also slide the row so it stays in the visible window;
      on phones the swipe hook glides the row to it. */
  const goTo = useCallback(
    (index: number) => {
      const next = Math.min(Math.max(index, 0), count - 1)
      setActive(next)
      setStart((s) => {
        if (next < s) return next
        if (next > s + VISIBLE - 1) return Math.min(next - VISIBLE + 1, maxStart)
        return s
      })
    },
    [count, maxStart],
  )

  useSwipeTrack({ trackRef, enabled: !isDesktop, active, count, onChange: goTo })

  const onActivate = useCallback(
    (index: number, source: 'hover' | 'focus' | 'click') => {
      if (isDesktop) {
        // Hovering a card that is only peeking in at the edge should not shove the row around.
        if (source === 'hover' && (index < start || index > start + VISIBLE - 1)) return
        goTo(index)
      } else if (source !== 'hover') {
        goTo(index)
      }
    },
    [isDesktop, start, goTo],
  )

  // Reset the row when switching between the desktop and mobile layouts.
  useEffect(() => {
    setActive(0)
    setStart(0)
  }, [isDesktop])

  const step = (dir: -1 | 1) => goTo(active + dir)

  return (
    <section className="uix-section" id={uiux.section.id} aria-labelledby="uiux-title">
      <div className="uix-frame">
        <h2 id="uiux-title" className="uix-heading">
          {uiux.section.heading}
        </h2>

        <div className="uix-carousel" aria-roledescription="carousel" aria-label="UI/UX projects">
          <ul
            ref={trackRef}
            className="uix-track"
            style={{ '--uix-start': isDesktop ? start : 0 } as CSSProperties}
          >
            {projects.map((project, i) => (
              <ProjectCard
                key={project.slug}
                project={project}
                index={i}
                active={i === active}
                onActivate={onActivate}
              />
            ))}
          </ul>

          <div className="uix-controls">
            <button
              type="button"
              className="uix-arrow"
              aria-label="Previous project"
              onClick={() => step(-1)}
              disabled={active === 0}
            >
              <svg viewBox="0 0 16 16" aria-hidden="true" style={{ transform: 'rotate(180deg)' }}>
                <path d="m6 3 5 5-5 5" />
              </svg>
            </button>
            <button
              type="button"
              className="uix-arrow"
              aria-label="Next project"
              onClick={() => step(1)}
              disabled={active === count - 1}
            >
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="m6 3 5 5-5 5" />
              </svg>
            </button>
            <span className="uix-count" aria-live="polite">
              {String(active + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
