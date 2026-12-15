import { useEffect, useRef } from 'react'
import data from '../../content/footer.json'

type FooterCopy = {
  monogram: string
  menuTitle: string
  menu: { label: string; href: string }[]
  contactTitle: string
  email: string
  linkedin: string
  resume: string
  credit: string
  wordmark: string
}

const copy = data as FooterCopy

/** Text that rolls up to a second copy of itself on hover. */
function RollLink({ label, href, external }: { label: string; href?: string; external?: boolean }) {
  const inner = (
    <span className="footer-link__roll" aria-hidden="true">
      <span>{label}</span>
      <span>{label}</span>
    </span>
  )
  if (!href) {
    return (
      <span className="footer-link footer-link--empty">
        <span className="sr-only">{label}</span>
        {inner}
      </span>
    )
  }
  return (
    <a
      className="footer-link"
      href={href}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      <span className="sr-only">{label}</span>
      {inner}
    </a>
  )
}

/** Scales the big name so its letters run exactly from one edge of the screen to the other. */
function useFitToWidth() {
  const ref = useRef<HTMLParagraphElement | null>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const fit = () => {
      const target = el.parentElement?.clientWidth ?? 0
      if (!target) return
      el.style.fontSize = '100px'
      const letters = el.scrollWidth
      // A hair over 100% so the outer letters just kiss the edges, like the reference.
      if (letters > 0) el.style.fontSize = `${(100 * target * 1.01) / letters}px`
    }
    fit()
    document.fonts?.ready.then(fit)
    const ro = new ResizeObserver(fit)
    if (el.parentElement) ro.observe(el.parentElement)
    return () => ro.disconnect()
  }, [])
  return ref
}

export default function Footer() {
  const wordRef = useFitToWidth()
  return (
    <footer id="contact" className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__top">
          <a href="#home" className="site-footer__mark" aria-label="Back to top">
            {copy.monogram}
          </a>
          <div className="site-footer__navs">
            <nav aria-label={copy.menuTitle} className="site-footer__nav">
              <p className="site-footer__title">{copy.menuTitle}</p>
              <ul>
                {copy.menu.map((m) => (
                  <li key={m.label}>
                    <RollLink label={m.label} href={m.href} />
                  </li>
                ))}
              </ul>
            </nav>
            <nav aria-label={copy.contactTitle} className="site-footer__nav">
              <p className="site-footer__title">{copy.contactTitle}</p>
              <ul>
                <li>
                  <RollLink label="Email" href={copy.email ? `mailto:${copy.email}` : undefined} />
                </li>
                <li>
                  <RollLink label="LinkedIn" href={copy.linkedin || undefined} external />
                </li>
                <li>
                  <RollLink label="Resume" href={copy.resume || undefined} external />
                </li>
              </ul>
            </nav>
          </div>
        </div>

        <p className="site-footer__credit">{copy.credit}</p>
      </div>

      <p ref={wordRef} className="site-footer__wordmark" aria-hidden="true">
        {copy.wordmark}
      </p>
    </footer>
  )
}
