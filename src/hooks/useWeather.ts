import { useEffect, useState } from 'react'
import type { VisitorLocation } from './useVisitorLocation'

export type WeatherDay = {
  date: string
  dayLabel: string
  code: number
  tempMax: number
}

export type WeatherData = {
  days: WeatherDay[]
  unit: '°F' | '°C'
}

function dayLabel(dateStr: string) {
  // dateStr is YYYY-MM-DD; parse as local date
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 3)
}

export function useWeather(location: VisitorLocation, ready: boolean) {
  const [data, setData] = useState<WeatherData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!ready) return
    let alive = true
    const isUS = location.country.toUpperCase() === 'USA' || location.country.toUpperCase() === 'US' || location.country.toUpperCase() === 'UNITED STATES'
    const unitParam = isUS ? 'fahrenheit' : 'celsius'
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(
      location.latitude,
    )}&longitude=${encodeURIComponent(
      location.longitude,
    )}&daily=weather_code,temperature_2m_max&timezone=auto&temperature_unit=${unitParam}&forecast_days=7`

    setLoading(true)
    fetch(url)
      .then((r) => r.json())
      .then((json) => {
        if (!alive) return
        const dates: string[] = json?.daily?.time ?? []
        const codes: number[] = json?.daily?.weather_code ?? []
        const temps: number[] = json?.daily?.temperature_2m_max ?? []
        const days: WeatherDay[] = dates.slice(0, 7).map((date: string, i: number) => ({
          date,
          dayLabel: dayLabel(date),
          code: Number(codes[i] ?? 0),
          tempMax: Math.round(Number(temps[i] ?? 0)),
        }))
        setData({ days, unit: isUS ? '°F' : '°C' })
      })
      .catch(() => {
        if (!alive) return
        setData(null)
      })
      .finally(() => {
        if (alive) setLoading(false)
      })

    return () => {
      alive = false
    }
  }, [location.country, location.latitude, location.longitude, ready])

  return { data, loading }
}
