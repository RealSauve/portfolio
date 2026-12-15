export default function StatusBar({ url }: { url: string | null }) {
  return (
    <div
      className={`pointer-events-none absolute transition-all duration-150 ${url ? 'translate-y-0 opacity-100' : 'translate-y-1 opacity-0'}`}
      aria-hidden={!url}
      style={{
        left: 16,
        bottom: 14,
        zIndex: 120,
        maxWidth: 520,
        padding: '6px 10px',
        borderRadius: 8,
        background: 'rgba(47,47,47,0.92)',
        color: '#fff',
        fontSize: 12,
        fontFamily: "'DM Sans', system-ui, -apple-system, sans-serif",
        boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      }}
    >
      {url ?? ' '}
    </div>
  )
}
