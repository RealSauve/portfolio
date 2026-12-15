import { useEffect, useState } from 'react'
import { hero } from '../lib/content'

export type VisitorLocation = {
  country: string
  timeZone: string
  latitude: number
  longitude: number
  source: 'ip' | 'timezone' | 'default'
}

const CACHE_KEY = 'portfolio-visitor-location'

const TZ_COUNTRY: Record<string, { country: string; lat: number; lon: number }> = {
  'Africa/Lagos': { country: 'Nigeria', lat: 6.5244, lon: 3.3792 },
  'Africa/Abuja': { country: 'Nigeria', lat: 9.0765, lon: 7.3986 },
  'America/New_York': { country: 'USA', lat: 40.7128, lon: -74.006 },
  'America/Chicago': { country: 'USA', lat: 41.8781, lon: -87.6298 },
  'America/Denver': { country: 'USA', lat: 39.7392, lon: -104.9903 },
  'America/Los_Angeles': { country: 'USA', lat: 34.0522, lon: -118.2437 },
  'America/Phoenix': { country: 'USA', lat: 33.4484, lon: -112.074 },
  'America/Toronto': { country: 'Canada', lat: 43.6532, lon: -79.3832 },
  'America/Vancouver': { country: 'Canada', lat: 49.2827, lon: -123.1207 },
  'Europe/London': { country: 'UK', lat: 51.5074, lon: -0.1278 },
  'Europe/Paris': { country: 'France', lat: 48.8566, lon: 2.3522 },
  'Europe/Berlin': { country: 'Germany', lat: 52.52, lon: 13.405 },
  'Europe/Amsterdam': { country: 'Netherlands', lat: 52.3676, lon: 4.9041 },
  'Africa/Accra': { country: 'Ghana', lat: 5.6037, lon: -0.187 },
  'Africa/Nairobi': { country: 'Kenya', lat: -1.2921, lon: 36.8219 },
  'Africa/Johannesburg': { country: 'South Africa', lat: -26.2041, lon: 28.0473 },
  'Asia/Dubai': { country: 'UAE', lat: 25.2048, lon: 55.2708 },
  'Asia/Kolkata': { country: 'India', lat: 19.076, lon: 72.8777 },
  'Asia/Singapore': { country: 'Singapore', lat: 1.3521, lon: 103.8198 },
  'Asia/Tokyo': { country: 'Japan', lat: 35.6762, lon: 139.6503 },
}

function fallbackFromTimeZone(): VisitorLocation {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || hero.location.defaultTimeZone
  const mapped = TZ_COUNTRY[tz]
  if (mapped) {
    return { country: mapped.country, timeZone: tz, latitude: mapped.lat, longitude: mapped.lon, source: 'timezone' }
  }
  // Derive a rough label from timezone region when unknown
  const part = tz.split('/').pop()?.replace(/_/g, ' ') || hero.location.defaultCountry
  return {
    country: part.toUpperCase().length <= 4 ? part.toUpperCase() : part,
    timeZone: tz,
    latitude: hero.location.defaultLatitude,
    longitude: hero.location.defaultLongitude,
    source: 'timezone',
  }
}

function defaultLocation(): VisitorLocation {
  return {
    country: hero.location.defaultCountry,
    timeZone: hero.location.defaultTimeZone,
    latitude: hero.location.defaultLatitude,
    longitude: hero.location.defaultLongitude,
    source: 'default',
  }
}

async function lookup(): Promise<VisitorLocation> {
  // 1) IP geolocation with timeout
  try {
    const controller = new AbortController()
    const timer = window.setTimeout(() => controller.abort(), 2000)
    const res = await fetch(hero.location.geoLookup, { signal: controller.signal })
    window.clearTimeout(timer)
    if (res.ok) {
      const data = await res.json()
      if (data && data.success !== false && data.country && data.timezone?.id) {
        return {
          country: String(data.country_code || data.country).toUpperCase() === 'US' ? 'USA' : String(data.country),
          timeZone: String(data.timezone.id),
          latitude: Number(data.latitude) || hero.location.defaultLatitude,
          longitude: Number(data.longitude) || hero.location.defaultLongitude,
          source: 'ip',
        }
      }
    }
  } catch {
    // fall through
  }

  // 2) browser timezone fallback
  try {
    return fallbackFromTimeZone()
  } catch {
    // fall through
  }

  // 3) default
  return defaultLocation()
}

function readCache(): VisitorLocation | null {
  try {
    const cached = sessionStorage.getItem(CACHE_KEY)
    if (cached) return JSON.parse(cached) as VisitorLocation
  } catch {
    /* ignore */
  }
  return null
}

// Every consumer (menu, clock, calendar, weather, dock) needs the same
// visitor location. Keep one shared lookup so we only hit ipwho.is once and
// every widget renders the same country / time-zone / coordinates.
let sharedLocation: VisitorLocation | null = null
let pendingLookup: Promise<VisitorLocation> | null = null
const listeners = new Set<(location: VisitorLocation) => void>()

function publish(location: VisitorLocation) {
  sharedLocation = location
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify(location))
  } catch {
    /* ignore */
  }
  listeners.forEach((listener) => listener(location))
}

function ensureLocation(): Promise<VisitorLocation> {
  if (sharedLocation) return Promise.resolve(sharedLocation)

  const cached = readCache()
  if (cached) {
    sharedLocation = cached
    return Promise.resolve(cached)
  }

  if (!pendingLookup) {
    pendingLookup = lookup()
      .then((location) => {
        publish(location)
        return location
      })
      .finally(() => {
        pendingLookup = null
      })
  }
  return pendingLookup
}

export function useVisitorLocation() {
  const [location, setLocation] = useState<VisitorLocation>(() => sharedLocation ?? readCache() ?? defaultLocation())
  const [ready, setReady] = useState(() => !!sharedLocation || !!readCache())

  useEffect(() => {
    let alive = true
    const onChange = (next: VisitorLocation) => {
      if (!alive) return
      setLocation(next)
      setReady(true)
    }
    listeners.add(onChange)
    ensureLocation().then(onChange).catch(() => {
      if (alive) setReady(true)
    })
    return () => {
      alive = false
      listeners.delete(onChange)
    }
  }, [])

  return { location, ready }
}
