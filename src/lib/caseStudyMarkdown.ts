/**
 * Loads content/case-studies/*.md and splits each file into its front matter
 * and markdown body. The front matter follows CASE_STUDY_TEMPLATE.md:
 * quoted scalars, a `links:` map and a `stats:` list of { value, label }.
 */

export type CaseStudyStat = { value: string; label: string }

export type CaseStudyDoc = {
  slug: string
  title: string
  meta: string
  lead: string
  skills: string
  links: { live?: string; liveLabel?: string }
  stats: CaseStudyStat[]
  body: string
}

const files = (import.meta as ImportMeta & { glob: (...args: any[]) => Record<string, string> }).glob(
  '/content/case-studies/*.md',
  { query: '?raw', import: 'default', eager: true },
) as Record<string, string>

function unquote(raw: string) {
  const v = raw.trim()
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
    return v.slice(1, -1).replace(/\\"/g, '"')
  }
  return v
}

function stripComment(line: string) {
  // Drop "# comment" that sits outside quotes.
  let inQuote = false
  for (let i = 0; i < line.length; i++) {
    const c = line[i]
    if (c === '"') inQuote = !inQuote
    if (c === '#' && !inQuote && (i === 0 || /\s/.test(line[i - 1]))) return line.slice(0, i)
  }
  return line
}

function parseFrontMatter(block: string) {
  const data: Record<string, unknown> = {}
  let currentKey: string | null = null
  let currentItem: Record<string, string> | null = null

  for (const rawLine of block.split(/\r?\n/)) {
    const line = stripComment(rawLine).replace(/\s+$/, '')
    if (!line.trim()) continue
    const indent = line.length - line.trimStart().length
    const text = line.trim()

    if (indent === 0) {
      const m = text.match(/^([\w-]+):\s*(.*)$/)
      if (!m) continue
      currentKey = m[1]
      currentItem = null
      data[currentKey] = m[2] ? unquote(m[2]) : undefined
      continue
    }
    if (!currentKey) continue

    if (text.startsWith('- ')) {
      const list = Array.isArray(data[currentKey]) ? (data[currentKey] as Record<string, string>[]) : []
      currentItem = {}
      list.push(currentItem)
      data[currentKey] = list
      const m = text.slice(2).match(/^([\w-]+):\s*(.*)$/)
      if (m) currentItem[m[1]] = unquote(m[2])
      continue
    }

    const m = text.match(/^([\w-]+):\s*(.*)$/)
    if (!m) continue
    if (currentItem) {
      currentItem[m[1]] = unquote(m[2])
    } else {
      const map = (data[currentKey] && typeof data[currentKey] === 'object' ? data[currentKey] : {}) as Record<string, string>
      map[m[1]] = unquote(m[2])
      data[currentKey] = map
    }
  }
  return data
}

function parse(slug: string, raw: string): CaseStudyDoc {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/)
  const fm = m ? parseFrontMatter(m[1]) : {}
  const body = (m ? m[2] : raw).trim()
  const str = (k: string) => (typeof fm[k] === 'string' ? (fm[k] as string) : '')
  const stats = (Array.isArray(fm.stats) ? (fm.stats as CaseStudyStat[]) : []).filter((s) => s.value && s.label)
  const links = (fm.links && typeof fm.links === 'object' ? fm.links : {}) as CaseStudyDoc['links']

  return {
    slug: str('slug') || slug,
    title: str('title'),
    meta: str('meta'),
    lead: str('lead'),
    skills: str('skills'),
    links: { live: links.live || undefined, liveLabel: links.liveLabel || undefined },
    stats,
    body,
  }
}

/** Returns the parsed case study for a folder's caseStudyFile path, if the file exists. */
export function loadCaseStudy(caseStudyFile: string): CaseStudyDoc | null {
  const key = `/${caseStudyFile.replace(/^\//, '')}`
  const raw = files[key]
  if (raw === undefined) return null
  const slug = key.split('/').pop()!.replace(/\.md$/, '')
  return parse(slug, raw)
}

/** True when the file has something to show beyond its front matter. */
export function hasContent(doc: CaseStudyDoc | null): doc is CaseStudyDoc {
  return Boolean(doc && (doc.body || doc.lead))
}
