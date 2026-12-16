import heroData from '@content/hero.json'
import projectsData from '@content/projects.json'
import companiesData from '@content/companies.json'
import caseStudiesData from '@content/folders.json'

export type Project = {
  label: string
  slug: string
  summary: string
  /** Set true to take the folder off the desktop without deleting it. */
  hidden?: boolean
}

export type DockItem = {
  label: string
  href: string
}

export type AppIcon = {
  name: string
  icon: string
  fallback?: string
  href: string
}

export type HeroContent = {
  /** Calendly booking page, opened in a popup from the dock and the calendar widget. */
  booking: { url: string; title: string; closeLabel: string; openLabel: string; loading: string; tapHint: string }
  /** Phone-only copy. */
  mobile: { moveHint: string }
  name: string
  monogram: string
  menuRole: string
  headlineLine1: string
  headlineLine2: string
  underlinedWord?: string
  subtitle: string
  photo: string
  location: {
    mode: string
    geoLookup: string
    fallback: string
    defaultCountry: string
    defaultTimeZone: string
    defaultLatitude: number
    defaultLongitude: number
    labelStyle: string
  }
  weather: {
    provider: string
    days: number
    units: string
  }
  music: {
    /** Played when a track's own audio file is missing or fails to load. */
    fallbackSrc: string
    /** Tile colour shown behind the cover while it loads, or if it has none. */
    coverColor: string
    tracks: MusicTrack[]
  }
  appCluster: AppIcon[]
  dock: DockItem[]
}

export interface MusicTrack {
  title: string
  artist: string
  album?: string
  src: string
  cover?: string
  sourceUrl?: string
}

export const hero = heroData as HeroContent
export const projects = (projectsData as Project[]).filter((p) => !p.hidden)

export type Company = {
  name: string
  logo: string
  /** Logo height in px, set so every logo has the same visual weight. */
  logoHeight?: number
  /** True when the logo already spells the name, so the name isn't repeated beside it. */
  wordmark?: boolean
  href?: string
}

export type CompaniesContent = {
  title: string
  companies: Company[]
}

export const companies = companiesData as CompaniesContent

export type CaseStudyImage = {
  card: string
  alt: string
  objectPosition?: string
}

export type CaseStudyLink = {
  label: string
  href: string
}

export type CaseStudyFolder = {
  order: number
  slug: string
  tab: string
  headline: string
  body: string
  role: string
  year: string
  image: CaseStudyImage
  status: 'coming-soon' | 'published'
  caseStudyFile: string
  sourceDraft: string | null
  externalLink: CaseStudyLink | null
  /** "external": the live link is the only button, shown as the primary pill. */
  primaryAction?: 'case-study' | 'external'
  /** Set true to take the folder out of Selected projects without deleting it. */
  hidden?: boolean
}

export type CaseStudiesContent = {
  section: {
    id: string
    title: string
    eyebrowPrefix: string
    comingSoonLabel: string
    publishedLabel: string
  }
  folders: CaseStudyFolder[]
}

const allCaseStudies = caseStudiesData as CaseStudiesContent
export const caseStudies: CaseStudiesContent = {
  ...allCaseStudies,
  folders: allCaseStudies.folders.filter((f) => !f.hidden),
}

export const heroToCaseStudySlug: Record<string, string> = {
  'tripmate-ai-agent': 'tripmate-ai',
  'pm-talks': 'pm-talks',
  'tickets-mgmt': 'fixly',
  'hesed-v2': 'hesed-v2',
  'my-portfolio': 'portfolio-os',
}
