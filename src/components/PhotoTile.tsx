import { hero } from '../lib/content'

export default function PhotoTile({ className = '' }: { className?: string }) {
  return (
    <div
      className={`overflow-hidden p-0 ${className}`}
      aria-label="Portrait photo"
      style={{
        width: 224,
        height: 224,
        borderRadius: 24,
        border: '1px solid rgba(255,255,255,0.8)',
        boxShadow: '0 1px 2px rgba(0,0,0,0.05), 0 14px 36px rgba(20,30,60,0.12)',
      }}
    >
      <img src={hero.photo} alt={`Portrait of ${hero.name}`} className="h-full w-full object-cover" draggable={false} loading="eager" />
    </div>
  )
}
