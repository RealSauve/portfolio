import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import ReactMarkdown, { type Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { caseStudies } from '../../lib/content'
import { hasContent, loadCaseStudy } from '../../lib/caseStudyMarkdown'
import ComingSoon from './ComingSoon'

const BACK_HREF = '/#case-studies'

// Images live in /public; markdown can write them with or without a leading slash.
const markdownComponents: Components = {
  img: ({ src, alt }) => {
    const url = typeof src === 'string' && !/^(https?:)?\//.test(src) ? `/${src}` : src
    return (
      <span className="csp-figure">
        <img src={url} alt={alt ?? ''} loading="lazy" decoding="async" />
        {alt ? <span className="csp-figure__caption">{alt}</span> : null}
      </span>
    )
  },
  a: ({ href, children }) => {
    const external = typeof href === 'string' && /^https?:/.test(href)
    return (
      <a href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
        {children}
      </a>
    )
  },
  table: ({ children }) => (
    <div className="csp-table">
      <table>{children}</table>
    </div>
  ),
}

export default function CaseStudyPage() {
  const { slug } = useParams()
  const sorted = [...caseStudies.folders].sort((a, b) => a.order - b.order)
  const folder = sorted.find((f) => f.slug === slug)
  const doc = folder ? loadCaseStudy(folder.caseStudyFile) : null
  const isPublished = folder?.status === 'published' && hasContent(doc)

  useEffect(() => {
    window.scrollTo(0, 0)
    if (doc?.title) document.title = `${doc.title} · Owoidoho Ukoh`
  }, [slug, doc?.title])

  if (!folder) {
    return (
      <main className="csp">
        <div className="csp__wrap">
          <Link to={BACK_HREF} className="csp-link csp-back">
            ← Back to overview
          </Link>
          <header className="csp-header">
            <p className="csp-meta">404</p>
            <h1 className="csp-title">Project not found</h1>
          </header>
        </div>
      </main>
    )
  }

  if (!isPublished || !doc) {
    return <ComingSoon title={folder.headline} />
  }

  // Next published project, wrapping round to the first.
  const published = sorted.filter((f) => f.status === 'published' && hasContent(loadCaseStudy(f.caseStudyFile)))
  const at = published.findIndex((f) => f.slug === folder.slug)
  const next = published.length > 1 ? published[(at + 1) % published.length] : null
  const nextTitle = next ? loadCaseStudy(next.caseStudyFile)?.title || next.tab : ''

  const liveHref = doc.links.live || folder.externalLink?.href
  const liveLabel = doc.links.liveLabel || folder.externalLink?.label || 'Visit live site'

  return (
    <main className="csp">
      <div className="csp__wrap">
        <Link to={BACK_HREF} className="csp-link csp-back">
          ← Back to overview
        </Link>

        <header className="csp-header">
          <p className="csp-meta">Selected project</p>
          <h1 className="csp-title">{doc.title || folder.tab}</h1>
          {doc.meta ? <p className="csp-meta csp-header__sub">{doc.meta}</p> : null}
        </header>

        {doc.lead ? <p className="csp-lead">{doc.lead}</p> : null}

        {liveHref ? (
          <p className="csp-live">
            <a className="csp-pill csp-pill--ghost" href={liveHref} target="_blank" rel="noopener noreferrer">
              {liveLabel} <span aria-hidden="true">↗</span>
            </a>
          </p>
        ) : null}

        {doc.stats.length ? (
          <div className="csp-stats" style={{ ['--cols' as string]: Math.min(doc.stats.length, 4) }}>
            {doc.stats.map((s) => (
              <div key={s.label} className="csp-stat">
                <p className="csp-stat__value">{s.value}</p>
                <p className="csp-meta">{s.label}</p>
              </div>
            ))}
          </div>
        ) : null}

        {doc.body ? (
          <article className="csp-body">
            <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
              {doc.body}
            </ReactMarkdown>
          </article>
        ) : null}

        {doc.skills ? (
          <section className="csp-skills" aria-label="Skills demonstrated">
            <p className="csp-meta">Skills demonstrated</p>
            <p className="csp-skills__list">{doc.skills}</p>
          </section>
        ) : null}

        <nav className="csp-footer" aria-label="Project navigation">
          <Link to={BACK_HREF} className="csp-link">
            ← All work
          </Link>
          {next ? (
            <Link to={`/case-studies/${next.slug}`} className="csp-pill csp-pill--primary">
              Next: {nextTitle} <span aria-hidden="true">→</span>
            </Link>
          ) : null}
        </nav>
      </div>
    </main>
  )
}
