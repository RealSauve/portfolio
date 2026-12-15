import { hero } from '../lib/content'

export default function Headline({ className = '', style, compact = false }: { className?: string; style?: React.CSSProperties; compact?: boolean }) {
  return (
    <div className={`select-none text-center ${className}`} style={style}>
      <div data-object="headline" style={{ display: compact ? 'block' : 'inline-block' }}>
        <h1
          style={{
            fontFamily: "'Bricolage Grotesque', 'DM Sans', system-ui, -apple-system, sans-serif",
            fontSize: compact ? 40 : 70,
            lineHeight: 1.05,
            letterSpacing: '-0.025em',
            fontWeight: 800,
            color: '#111111',
            margin: 0,
          }}
        >
          <span style={{ display: 'block', whiteSpace: compact ? 'normal' : 'nowrap' }}>{hero.headlineLine1}</span>
          <span style={{ display: 'block', whiteSpace: compact ? 'normal' : 'nowrap' }}>{hero.headlineLine2}</span>
        </h1>
        <p
          style={{
            fontFamily: "'DM Sans', system-ui, -apple-system, sans-serif",
            fontSize: compact ? 17 : 26,
            lineHeight: 1.6,
            fontWeight: 400,
            color: '#8A8A8E',
            maxWidth: 900,
            margin: compact ? '10px auto 0' : '18px auto 0',
            whiteSpace: compact ? 'normal' : 'nowrap',
          }}
        >
          {hero.subtitle}
        </p>
      </div>
    </div>
  )
}
