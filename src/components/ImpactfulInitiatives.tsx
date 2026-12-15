import { useEffect, useRef, type CSSProperties } from 'react'
import { companies, type Company } from '../lib/content'

/*
 * "Led impactful initiatives at": a small label, a thin rule, then one row of grey logos
 * that scrolls left continuously. Hovering (or tabbing into) the row pauses it so a logo
 * can be read or clicked. With reduced motion the row stands still and wraps.
 *
 * The track holds the logo set COPIES times, twice over; it moves by exactly one half,
 * so the loop has no seam. Speed is constant in px/s whatever the screen width.
 */
const COPIES = 3
const SPEED = 40 // px per second

function Logo({ c, hidden }: { c: Company; hidden: boolean }) {
  const inner = (
    <>
      <img
        src={c.logo}
        alt={hidden || !c.wordmark ? '' : c.name}
        className="initiatives__logo"
        style={{ '--logo-h': `${c.logoHeight ?? 28}px` } as CSSProperties}
        loading="lazy"
        decoding="async"
        draggable={false}
      />
      {!c.wordmark && <span className="initiatives__name">{c.name}</span>}
    </>
  )
  return (
    <li className="initiatives__item" aria-hidden={hidden || undefined}>
      {c.href ? (
        <a
          href={c.href}
          target="_blank"
          rel="noopener noreferrer"
          className="initiatives__link"
          tabIndex={hidden ? -1 : undefined}
        >
          {inner}
        </a>
      ) : (
        <span className="initiatives__link">{inner}</span>
      )}
    </li>
  )
}

export default function ImpactfulInitiatives() {
  const trackRef = useRef<HTMLUListElement | null>(null)
  const list = companies.companies

  // Set the loop duration from the real width so the speed stays the same everywhere.
  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    const update = () => {
      const half = track.scrollWidth / 2
      if (half > 0) track.style.setProperty('--marquee-duration', `${(half / SPEED).toFixed(2)}s`)
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(track)
    return () => ro.disconnect()
  }, [])

  const items = Array.from({ length: COPIES * 2 }, (_, copy) =>
    list.map((c) => <Logo key={`${copy}-${c.name}`} c={c} hidden={copy > 0} />),
  ).flat()

  return (
    <section className="initiatives" aria-labelledby="initiatives-title">
      <div className="initiatives__frame">
        <h2 id="initiatives-title" className="initiatives__title">
          {companies.title}
        </h2>
        <div className="initiatives__marquee">
          <ul ref={trackRef} className="initiatives__track">
            {items}
          </ul>
        </div>
      </div>
    </section>
  )
}
