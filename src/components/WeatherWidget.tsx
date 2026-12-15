import { useVisitorLocation } from '../hooks/useVisitorLocation'
import { useWeather } from '../hooks/useWeather'

const SUN = '#FFB800'
const CLOUD = '#A8B0B9'

function SunIcon() {
  const rays = Array.from({ length: 8 }, (_, i) => {
    const a = (i * 45 * Math.PI) / 180
    return (
      <line
        key={i}
        x1={11 + Math.sin(a) * 6.2}
        y1={9 - Math.cos(a) * 6.2}
        x2={11 + Math.sin(a) * 8.5}
        y2={9 - Math.cos(a) * 8.5}
        stroke={SUN}
        strokeWidth="2"
        strokeLinecap="round"
      />
    )
  })
  return (
    <svg width="22" height="18" viewBox="0 0 22 18" aria-hidden="true">
      <circle cx="11" cy="9" r="4.4" fill={SUN} />
      {rays}
    </svg>
  )
}

function CloudShape({ y = 0 }: { y?: number }) {
  return (
    <path
      transform={`translate(0 ${y})`}
      d="M6.4 16.2h9.5a3.25 3.25 0 0 0 .2-6.5 4.9 4.9 0 0 0-9.25-1.2A3.35 3.35 0 0 0 6.4 16.2z"
      fill={CLOUD}
    />
  )
}

function CloudIcon() {
  return (
    <svg width="22" height="18" viewBox="0 0 22 18" aria-hidden="true">
      <CloudShape />
    </svg>
  )
}

function PartlyCloudyIcon() {
  return (
    <svg width="22" height="18" viewBox="0 0 22 18" aria-hidden="true">
      <circle cx="8" cy="6.4" r="3.1" fill={SUN} />
      <g stroke={SUN} strokeWidth="1.6" strokeLinecap="round">
        <line x1="8" y1="0.8" x2="8" y2="2.2" />
        <line x1="8" y1="10.6" x2="8" y2="12" />
        <line x1="2.4" y1="6.4" x2="3.8" y2="6.4" />
        <line x1="12.2" y1="6.4" x2="13.6" y2="6.4" />
        <line x1="4" y1="2.4" x2="5" y2="3.4" />
        <line x1="11" y1="9.4" x2="12" y2="10.4" />
        <line x1="12" y1="2.4" x2="11" y2="3.4" />
        <line x1="5" y1="9.4" x2="4" y2="10.4" />
      </g>
      <CloudShape />
    </svg>
  )
}

function RainIcon() {
  return (
    <svg width="22" height="18" viewBox="0 0 22 18" aria-hidden="true">
      <CloudShape y={-2} />
      <g stroke={CLOUD} strokeWidth="1.7" strokeLinecap="round">
        <line x1="8" y1="14.4" x2="7.4" y2="16.8" />
        <line x1="11.4" y1="14.4" x2="10.8" y2="16.8" />
        <line x1="14.8" y1="14.4" x2="14.2" y2="16.8" />
      </g>
    </svg>
  )
}

function FogIcon() {
  return (
    <svg width="22" height="18" viewBox="0 0 22 18" aria-hidden="true">
      <CloudShape y={-3} />
      <g stroke={CLOUD} strokeWidth="1.8" strokeLinecap="round">
        <line x1="5" y1="14.4" x2="17" y2="14.4" />
        <line x1="7" y1="17" x2="15" y2="17" />
      </g>
    </svg>
  )
}

function SnowIcon() {
  return (
    <svg width="22" height="18" viewBox="0 0 22 18" aria-hidden="true">
      <CloudShape y={-2} />
      <g fill={CLOUD}>
        <circle cx="8" cy="15" r="0.95" />
        <circle cx="11.2" cy="17" r="0.95" />
        <circle cx="14.4" cy="15" r="0.95" />
      </g>
    </svg>
  )
}

function StormIcon() {
  return (
    <svg width="22" height="18" viewBox="0 0 22 18" aria-hidden="true">
      <CloudShape y={-2} />
      <path d="M11.6 12.6 8 16.6h2.1L9.6 18l3.8-4.1h-2.2l1.1-1.3z" fill={SUN} />
    </svg>
  )
}

function WeatherIcon({ code }: { code: number }) {
  if (code === 0 || code === 1) return <SunIcon />
  if (code === 2) return <PartlyCloudyIcon />
  if (code === 3) return <CloudIcon />
  if (code === 45 || code === 48) return <FogIcon />
  if (code >= 51 && code <= 67) return <RainIcon />
  if (code >= 71 && code <= 77) return <SnowIcon />
  if (code === 80 || code === 81 || code === 82) return <RainIcon />
  if (code === 85 || code === 86) return <SnowIcon />
  if (code >= 95) return <StormIcon />
  return <CloudIcon />
}

export default function WeatherWidget({ className = '' }: { className?: string }) {
  const { location, ready } = useVisitorLocation()
  const { data, loading } = useWeather(location, ready)

  const fallbackLabels = Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() + i)
    return d.toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 2)
  })

  return (
    <div
      className={className}
      aria-label={`Seven day weather forecast for ${location.country}`}
      style={{
        position: 'relative',
        width: 480,
        height: 162,
        borderRadius: 24,
        background: '#FCFCFC',
        boxShadow: '0 8px 32px rgba(0,0,0,.09), 0 1px 3px rgba(0,0,0,.05)',
      }}
    >
      <div style={{ position: 'absolute', left: 25, top: 30, fontSize: 15, lineHeight: 1, fontWeight: 600, color: '#717171' }}>
        {location.country}
      </div>

      <div
        style={{
          position: 'absolute',
          left: 22,
          top: 67,
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 62px)',
        }}
      >
        {(loading || !data ? fallbackLabels.map((label, i) => ({ label, code: null as number | null, temp: null as number | null, key: i })) : data.days.slice(0, 7).map((day, i) => ({
          label: day.dayLabel.slice(0, 2),
          code: day.code as number | null,
          temp: day.tempMax as number | null,
          key: i,
        }))).map((day) => (
          <div key={day.key} style={{ position: 'relative', width: 62, height: 68 }}>
            <div style={{ position: 'absolute', left: 0, right: 0, top: 0, fontSize: 12, lineHeight: 1, color: '#979797', textAlign: 'center' }}>
              {day.label}
            </div>
            <div style={{ position: 'absolute', left: 0, right: 0, top: 23, height: 18, display: 'flex', justifyContent: 'center' }}>
              {day.code === null ? (
                <span style={{ display: 'block', width: 18, height: 18, borderRadius: '50%', background: '#EFEFEF' }} />
              ) : (
                <WeatherIcon code={day.code} />
              )}
            </div>
            <div style={{ position: 'absolute', left: 0, right: 0, top: 55, fontSize: 13, lineHeight: 1, fontWeight: 500, color: '#717171', textAlign: 'center' }}>
              {day.temp === null ? '—' : `${day.temp}°`}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
