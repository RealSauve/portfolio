import { hero } from '../lib/content'
import { glassPointerProps } from './Glass'

export default function AppCluster({ className = '' }: { className?: string }) {
  const ptr = glassPointerProps()
  return (
    <div
      className={`glass-clear ${className}`}
      aria-label="App icons"
      style={{ width: 392, height: 176, borderRadius: 28, padding: 22 }}
      {...ptr}
    >
      <div
        style={{
          position: 'relative',
          display: 'grid',
          gridTemplateColumns: 'repeat(5, 58px)',
          gridTemplateRows: 'repeat(2, 58px)',
          columnGap: 14,
          rowGap: 14,
        }}
      >
        {hero.appCluster.map((app) => (
          <a
            key={app.name}
            href={app.href}
            target="_blank"
            rel="noreferrer noopener"
            aria-label={app.name}
            title={app.name}
            draggable={false}
            className="app-icon-link"
            style={{
              display: 'block',
              width: 58,
              height: 58,
              borderRadius: 13,
              cursor: 'pointer',
              boxShadow: '0 2px 6px rgba(0,0,0,.10)',
            }}
          >
            <img
              src={app.icon}
              alt=""
              width={58}
              height={58}
              draggable={false}
              loading="lazy"
              style={{ width: 58, height: 58, objectFit: 'contain', display: 'block', borderRadius: 13 }}
            />
          </a>
        ))}
      </div>
    </div>
  )
}
