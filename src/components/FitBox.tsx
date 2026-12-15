import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'

/**
 * Scales a fixed-size desktop widget down (never up) to the width it's given, keeping
 * its proportions, so the same widget can be reused in the phone layout.
 */
export default function FitBox({ width, height, children, className = '' }: { width: number; height: number; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement | null>(null)
  const [scale, setScale] = useState(1)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => setScale(Math.min(1, el.clientWidth / width))
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [width])

  return (
    <div ref={ref} className={`fitbox ${className}`} style={{ minHeight: height * scale }}>
      {/* zoom (unlike transform) also shrinks the space the widget takes, so nothing overflows. */}
      <div style={{ width, height, zoom: scale }}>{children}</div>
    </div>
  )
}
