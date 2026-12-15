import { useMemo, useState, type CSSProperties } from 'react'
import { hero } from '../lib/content'
import { glassPointerProps } from './Glass'

type Props = {
  scale: number
  className?: string
  style?: CSSProperties
}

const ICON = 62
const PAD = 14
const GAP = 15
const DIVIDER = 29
const CENTER_X = 950

const COUNT = hero.dock.length
const BASE_WIDTH = ICON * COUNT + GAP * (COUNT - 2) + DIVIDER + PAD * 2
const BASE_LEFT = CENTER_X - BASE_WIDTH / 2

/** Unscaled layout width of the dock, used to fit it inside small viewports. */
export const DOCK_BASE_WIDTH = BASE_WIDTH

// Home sits alone before the divider; the rest follow it, GAP apart.
const BASE_CENTERS: Record<string, number> = Object.fromEntries(
  hero.dock.map((item, i) => [
    item.label,
    i === 0 ? BASE_LEFT + PAD + ICON / 2 : BASE_LEFT + PAD + ICON + DIVIDER + (i - 1) * (ICON + GAP) + ICON / 2,
  ]),
)

function Magnified({ label }: { label: string }) {
  if (label === 'Projects') {
    return (
      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h4l2 2.5h7A1.5 1.5 0 0 1 19 9v8a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 3 17V6.5z" />
      </svg>
    )
  }
  if (label === 'About') {
    return (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="10" r="3" />
        <path d="M6.17 18.34A4 4 0 0 1 10 15.5h4a4 4 0 0 1 3.83 2.84" />
      </svg>
    )
  }
  if (label === 'Resume') {
    // A document with a folded corner and text lines.
    return (
      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M14 3H7.5A1.5 1.5 0 0 0 6 4.5v15A1.5 1.5 0 0 0 7.5 21h9a1.5 1.5 0 0 0 1.5-1.5V7l-4-4z" />
        <path d="M14 3v4h4" />
        <path d="M9 12h6M9 15.5h6M9 9h2" />
      </svg>
    )
  }
  if (label === 'Contact') {
    return (
      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 3.5h10.5A1.5 1.5 0 0 1 18 5v14a1.5 1.5 0 0 1-1.5 1.5H6V3.5z" />
        <path d="M6 3.5H4.8A1.8 1.8 0 0 0 3 5.3v13.4a1.8 1.8 0 0 0 1.8 1.8H6" />
        <circle cx="12" cy="9.4" r="1.9" />
        <path d="M9.2 15.4c.4-1.5 1.5-2.3 2.8-2.3s2.4.8 2.8 2.3" />
      </svg>
    )
  }
  return null
}

function tileStyle(label: string): CSSProperties {
  if (label === 'Home') return { background: '#FFFFFF', border: '1px solid rgba(0,0,0,0.08)' }
  const map: Record<string, string> = {
    Projects: 'linear-gradient(180deg, #6CB4F8 0%, #2F7FE0 100%)',
    About: 'linear-gradient(180deg, #FF8FA3 0%, #F2496A 100%)',
    Resume: 'linear-gradient(180deg, #FFC56B 0%, #F59A23 100%)',
    Contact: 'linear-gradient(180deg, #67D1AE 0%, #2FA47F 100%)',
  }
  return { background: map[label] ?? '#777777' }
}

export default function Dock({ scale, className = '', style }: Props) {
  const [hovered, setHovered] = useState<string | null>(null)
  const [scales, setScales] = useState<Record<string, number>>({})
  const ptr = glassPointerProps()
  const scaleFor = (label: string) => scales[label] ?? 1

  const totalWidth = useMemo(() => {
    const sum = hero.dock.reduce((acc, item) => acc + ICON * scaleFor(item.label), 0)
    return sum + GAP * (hero.dock.length - 2) + DIVIDER + PAD * 2
  }, [scales])

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    // The dock now lives outside the scaled stage, so measure its own box instead.
    const rect = e.currentTarget.getBoundingClientRect()
    const x = CENTER_X + (e.clientX - (rect.left + rect.width / 2)) / (scale || 1)

    let nearest: string | null = null
    let nearestD = Number.POSITIVE_INFINITY
    const next: Record<string, number> = {}
    Object.entries(BASE_CENTERS).forEach(([label, centre]) => {
      const d = Math.abs(x - centre)
      next[label] = 1 + 0.45 * Math.exp(-Math.pow(d / 70, 2))
      if (d < nearestD) {
        nearestD = d
        nearest = label
      }
    })
    setScales(next)
    setHovered(nearest)
  }

  const handleLeave = () => {
    setScales({})
    setHovered(null)
  }

  return (
    <div
      className={`dock glass-clear ${className}`}
      data-object="dock"
      aria-label="Dock"
      onPointerMove={(e) => {
        ptr.onPointerMove(e)
        handleMove(e)
      }}
      onPointerLeave={(e) => {
        ptr.onPointerLeave(e)
        handleLeave()
      }}
      style={{
        position: 'relative',
        width: totalWidth,
        transition: 'width 160ms cubic-bezier(.2,.8,.2,1)',
        ...style,
      }}
    >
      {hero.dock.map((item, index) => {
        const isHome = item.label === 'Home'
        const iconScale = scaleFor(item.label)
        const showTooltip = hovered === item.label
        return (
          <div key={item.label} style={{ display: 'contents' }}>
            {index === 1 ? <div className="dock-divider" aria-hidden="true" /> : null}
            <div
              className="dock-item"
              style={{
                width: ICON * iconScale,
                position: 'relative',
                marginLeft: index > 1 ? GAP : 0,
                transition: 'width 160ms cubic-bezier(.2,.8,.2,1)',
              }}
            >
              <span
                className="dock-tooltip"
                data-show={showTooltip ? 'true' : 'false'}
                style={{ bottom: ICON * iconScale + 18 }}
                aria-hidden={!showTooltip}
              >
                {item.label}
              </span>
              <a
                href={item.href}
                aria-label={item.label}
                {...(/^https?:/.test(item.href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                onFocus={() => setHovered(item.label)}
                onBlur={() => setHovered(null)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: ICON,
                  height: ICON,
                  borderRadius: 14,
                  transform: `scale(${iconScale})`,
                  transformOrigin: 'bottom center',
                  transition: 'transform 160ms cubic-bezier(.2,.8,.2,1), box-shadow 160ms ease',
                  boxShadow: iconScale > 1.02 ? '0 8px 16px rgba(0,0,0,0.18)' : '0 1px 2px rgba(0,0,0,0.12)',
                  cursor: 'pointer',
                  ...tileStyle(item.label),
                }}
              >
                {isHome ? (
                  <span style={{ fontSize: 22, lineHeight: 1, fontWeight: 700, color: '#1F1F1F', letterSpacing: '-0.02em' }}>OU</span>
                ) : (
                  <Magnified label={item.label} />
                )}
              </a>
            </div>
          </div>
        )
      })}
    </div>
  )
}
