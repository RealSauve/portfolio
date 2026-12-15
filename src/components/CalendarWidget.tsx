import { useNow } from '../hooks/useNow'
import { useVisitorLocation } from '../hooks/useVisitorLocation'
import { glassPointerProps } from './Glass'
import { openBooking } from '../lib/booking'
import { hero } from '../lib/content'

function getDateParts(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'long',
    month: 'numeric',
    day: 'numeric',
    year: 'numeric',
  }).formatToParts(date)
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? ''
  const monthIndex = Number(get('month')) - 1
  return { weekday: get('weekday'), day: Number(get('day')), year: Number(get('year')), monthIndex }
}

function buildMonthGrid(year: number, monthIndex: number) {
  const first = new Date(year, monthIndex, 1)
  const startDay = first.getDay()
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate()
  const cells: Array<number | null> = []
  for (let i = 0; i < startDay; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(d)
  while (cells.length < 42) cells.push(null)
  return cells
}

const WEEK_HEADERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

export default function CalendarWidget({ className = '' }: { className?: string }) {
  const now = useNow(60_000)
  const { location } = useVisitorLocation()
  const { weekday, day, year, monthIndex } = getDateParts(now, location.timeZone)
  const cells = buildMonthGrid(year, monthIndex)
  const ptr = glassPointerProps()

  return (
    <div
      className={`glass ${className}`}
      aria-label={`Calendar showing ${weekday}, ${new Intl.DateTimeFormat('en-US', { month: 'long' }).format(new Date(year, monthIndex, day))} ${day}`}
      style={{ width: 225, height: 225, borderRadius: 24, overflow: 'hidden' }}
      {...ptr}
    >
      <div
        style={{
          position: 'absolute',
          left: 22,
          top: 25.5,
          fontSize: 13,
          lineHeight: 1,
          fontWeight: 700,
          letterSpacing: '0.04em',
          textTransform: 'uppercase',
          color: '#FF3700',
        }}
      >
        {weekday}
      </div>
      <div
        style={{
          position: 'absolute',
          left: 22,
          top: 44,
          fontSize: 31,
          lineHeight: 1,
          fontWeight: 800,
          color: '#000000',
        }}
      >
        <button type="button" className="calendar-book" onClick={openBooking} aria-haspopup="dialog" aria-label={hero.booking.openLabel} title={hero.booking.openLabel}>
          {day}
        </button>
      </div>

      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          left: 18.75,
          top: 84,
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 26.5px)',
          fontSize: 11,
          lineHeight: 1,
          fontWeight: 500,
          color: '#AFAFAF',
          textAlign: 'center',
        }}
      >
        {WEEK_HEADERS.map((d, i) => (
          <div key={`${d}-${i}`}>{d}</div>
        ))}
      </div>

      <div
        style={{
          position: 'absolute',
          left: 18.75,
          top: 102,
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 26.5px)',
          gridAutoRows: '17.5px',
          fontSize: 11,
          fontWeight: 400,
          color: '#808080',
        }}
      >
        {cells.map((d, i) => {
          const isToday = d === day
          return (
            <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {d ? (
                <span
                  {...(isToday
                    ? {
                        role: 'button',
                        tabIndex: 0,
                        className: 'calendar-book',
                        'aria-label': hero.booking.openLabel,
                        title: hero.booking.openLabel,
                        'aria-haspopup': 'dialog' as const,
                        'data-no-drag': true,
                        onClick: openBooking,
                        onKeyDown: (e: React.KeyboardEvent) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            openBooking()
                          }
                        },
                      }
                    : {})}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: isToday ? 17 : 'auto',
                    height: isToday ? 17 : 'auto',
                    borderRadius: isToday ? '50%' : 0,
                    background: isToday ? '#000000' : 'transparent',
                    color: isToday ? '#FFFFFF' : '#808080',
                    fontWeight: isToday ? 600 : 400,
                    lineHeight: 1,
                  }}
                >
                  {d}
                </span>
              ) : null}
            </div>
          )
        })}
      </div>
    </div>
  )
}
