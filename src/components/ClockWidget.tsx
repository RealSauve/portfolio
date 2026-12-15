import { useNow } from '../hooks/useNow'
import { useVisitorLocation } from '../hooks/useVisitorLocation'
import { glassPointerProps } from './Glass'

function getTimeParts(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
    hour12: false,
    hourCycle: 'h23',
  }).formatToParts(date)
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0)
  return { hour: get('hour') % 12, minute: get('minute'), second: get('second') }
}

const SIZE = 225
const C = SIZE / 2

export default function ClockWidget({ className = '' }: { className?: string }) {
  const now = useNow(1000)
  const { location } = useVisitorLocation()
  const { hour, minute, second } = getTimeParts(now, location.timeZone)
  const ptr = glassPointerProps()

  const minuteAngle = minute * 6
  const hourAngle = hour * 30 + minute * 0.5
  const secondAngle = second * 6

  const ticks = Array.from({ length: 12 }, (_, i) => {
    const cardinal = i % 3 === 0
    const outer = 85
    const inner = outer - (cardinal ? 8 : 6)
    const angle = (i * 30 * Math.PI) / 180
    return {
      i,
      x1: C + Math.sin(angle) * inner,
      y1: C - Math.cos(angle) * inner,
      x2: C + Math.sin(angle) * outer,
      y2: C - Math.cos(angle) * outer,
    }
  })

  const hand = (angleDeg: number, length: number, width: number, color: string) => {
    const angle = (angleDeg * Math.PI) / 180
    return (
      <line
        x1={C}
        y1={C}
        x2={C + Math.sin(angle) * length}
        y2={C - Math.cos(angle) * length}
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
      />
    )
  }

  return (
    <div
      className={`glass ${className}`}
      aria-label={`Analog clock showing local time in ${location.country}`}
      style={{ width: SIZE, height: SIZE, borderRadius: 24 }}
      {...ptr}
    >
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: 63,
          left: 0,
          right: 0,
          textAlign: 'center',
          textTransform: 'uppercase',
          fontSize: 14,
          lineHeight: 1,
          letterSpacing: '0.04em',
          color: '#989898',
          fontWeight: 500,
        }}
      >
        {location.country}
      </div>
      <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden="true" style={{ position: 'absolute', inset: 0 }}>
        {ticks.map((t) => (
          <line
            key={t.i}
            x1={t.x1}
            y1={t.y1}
            x2={t.x2}
            y2={t.y2}
            stroke="#A5A5A5"
            strokeWidth={2}
            strokeLinecap="round"
          />
        ))}
        {hand(hourAngle, 41, 7, '#000000')}
        {hand(minuteAngle, 64, 5, '#000000')}
        <g
          style={{
            transform: `rotate(${secondAngle}deg)`,
            transformOrigin: `${C}px ${C}px`,
            transformBox: 'view-box',
            transition: 'transform 120ms ease-out',
          }}
        >
          <line
            x1={C}
            y1={C + 14}
            x2={C}
            y2={C - 74}
            stroke="#FF3700"
            strokeWidth={2}
            strokeLinecap="round"
          />
        </g>
        <circle cx={C} cy={C} r={4.5} fill="#000000" />
      </svg>
    </div>
  )
}
