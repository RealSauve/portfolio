import { hero } from '../lib/content'
import { useNow } from '../hooks/useNow'
import { useVisitorLocation } from '../hooks/useVisitorLocation'

function formatMenuTime(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).formatToParts(date)
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? ''
  return `${get('weekday')}, ${get('month')} ${get('day')}  ${get('hour')}:${get('minute')} ${get('dayPeriod')}`
}

export default function MenuBar() {
  const now = useNow(1000)
  const { location } = useVisitorLocation()

  return (
    <header className="menu-bar" role="banner">
      <div className="menu-bar__left">
        <span className="menu-bar__monogram">{hero.monogram}</span>
        <span>{hero.name}</span>
        <span className="menu-bar__role">{hero.menuRole}</span>
      </div>
      <span className="menu-bar__time" aria-label="Current date and time">
        {formatMenuTime(now, location.timeZone)}
      </span>
    </header>
  )
}
