import type React from 'react'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import FolderTab from './FolderTab'
import ImageCard from './ImageCard'
import type { CaseStudyFolder } from '../../lib/content'

type Props = {
  folder: CaseStudyFolder
  index: number
  eyebrowPrefix: string
  comingSoonLabel: string
  publishedLabel: string
}

export default function StackFolder({ folder, index, eyebrowPrefix, comingSoonLabel, publishedLabel }: Props) {
  const ref = useRef<HTMLElement | null>(null)
  const published = folder.status === 'published'
  const href = `/case-studies/${folder.slug}`
  const liveOnly = folder.primaryAction === 'external' && folder.externalLink !== null

  // Every folder sticks at the same top, so folder N is fully in view once the
  // page has scrolled N folder-heights past the start of the stack.
  const scrollToSelf = () => {
    const el = ref.current
    const stack = el?.parentElement
    if (!el || !stack) return
    const stickyTop = Number.parseFloat(window.getComputedStyle(el).top) || 0
    const stackTop = stack.getBoundingClientRect().top + window.scrollY
    // Folders can differ in height (phones), so add up the ones before this one.
    let before = 0
    for (let i = 0; i < index; i++) before += (stack.children[i] as HTMLElement).offsetHeight
    const top = stackTop + before - stickyTop
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: Math.max(0, top), behavior: reduced ? 'auto' : 'smooth' })
  }

  const imageSrc = `/${folder.image.card.replace(/^\//, '')}`

  return (
    <article
      ref={ref}
      id={`case-study-${folder.slug}`}
      className="cs-folder"
      style={{ zIndex: 10 + index, '--i': index } as React.CSSProperties}
      aria-label={`${folder.tab} project`}
    >
      <FolderTab label={folder.tab} onSelect={scrollToSelf} />

      <div className="cs-folder__sheet">
        <div className="cs-folder__inner">
          <p className="cs-folder__eyebrow">
            {eyebrowPrefix}
            {folder.order}
          </p>

          <div className="cs-folder__row">
            <div className="cs-folder__copy">
              <h3 className="cs-folder__headline">{folder.headline}</h3>
              <p className="cs-folder__body">{folder.body}</p>

              <div className="cs-folder__btns">
                {liveOnly ? null : published ? (
                  <Link to={href} className="cs-pill cs-pill--primary">
                    {publishedLabel} <span aria-hidden="true">→</span>
                  </Link>
                ) : (
                  <button type="button" className="cs-pill cs-pill--primary" disabled>
                    {comingSoonLabel}
                  </button>
                )}

                {folder.externalLink ? (
                  <a
                    className={`cs-pill ${liveOnly ? 'cs-pill--primary' : 'cs-pill--ghost'}`}
                    href={folder.externalLink.href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {folder.externalLink.label} <span aria-hidden="true">↗</span>
                  </a>
                ) : null}

                {liveOnly && published ? (
                  <Link to={href} className="cs-pill cs-pill--ghost">
                    {publishedLabel} <span aria-hidden="true">→</span>
                  </Link>
                ) : null}
              </div>
            </div>

            <div className="cs-folder__media">
              <ImageCard
                src={imageSrc}
                alt={folder.image.alt}
                objectPosition={folder.image.objectPosition}
                published={published}
                href={href}
                priority={index === 0}
              />
            </div>
          </div>
        </div>
      </div>
    </article>
  )
}
