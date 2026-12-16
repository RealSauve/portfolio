import { useRef, useState, type ReactNode } from 'react'

type Props = {
  children: ReactNode
  /** Spoken name, used when the wrapper itself takes keyboard focus. */
  label?: string
  /** Make the wrapper focusable (for items without their own focusable element). */
  focusable?: boolean
  className?: string
}

// Phones: move an item by dragging it. `touch-action: pan-y` hands vertical
// swipes to the browser (the page still scrolls), while a gesture that starts
// sideways is ours and can then go anywhere. A drag never fires the tap/click
// underneath it. Arrow keys move the focused item for keyboard users.
let topZ = 20
const THRESHOLD = 6
const STEP = 12

export default function MobileMovable({ children, label, focusable = false, className = '' }: Props) {
  const ref = useRef<HTMLDivElement | null>(null)
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const [z, setZ] = useState(1)
  const [dragging, setDragging] = useState(false)
  const drag = useRef<{ id: number; sx: number; sy: number; bx: number; by: number; moved: boolean } | null>(null)
  const suppressClick = useRef(false)

  // Keep the item inside the hero (the closest .m-hero) so it can't be lost off-screen.
  const clamp = (x: number, y: number, base = pos) => {
    const el = ref.current
    const box = el?.closest('.m-hero') as HTMLElement | null
    if (!el || !box) return { x, y }
    const r = el.getBoundingClientRect()
    const b = box.getBoundingClientRect()
    // Natural (un-moved) rect = current rect minus current offset.
    const left = r.left - base.x
    const top = r.top - base.y
    return {
      x: Math.min(Math.max(x, b.left - left), b.right - (left + r.width)),
      y: Math.min(Math.max(y, b.top - top), b.bottom - (top + r.height)),
    }
  }

  const lift = () => setZ(++topZ)

  return (
    <div
      ref={ref}
      className={`m-movable ${dragging ? 'is-dragging' : ''} ${className}`}
      style={{ transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`, zIndex: z }}
      tabIndex={focusable ? 0 : undefined}
      role={focusable ? 'group' : undefined}
      aria-label={focusable && label ? `${label}. Use arrow keys to move.` : undefined}
      onPointerDown={(e) => {
        if (e.button !== 0) return
        drag.current = { id: e.pointerId, sx: e.clientX, sy: e.clientY, bx: pos.x, by: pos.y, moved: false }
      }}
      onPointerMove={(e) => {
        const d = drag.current
        if (!d || d.id !== e.pointerId) return
        const dx = e.clientX - d.sx
        const dy = e.clientY - d.sy
        if (!d.moved) {
          if (Math.hypot(dx, dy) < THRESHOLD) return
          d.moved = true
          ref.current?.setPointerCapture(e.pointerId)
          setDragging(true)
          lift()
        }
        setPos(clamp(d.bx + dx, d.by + dy, { x: d.bx, y: d.by }))
      }}
      onPointerUp={(e) => {
        const d = drag.current
        if (!d || d.id !== e.pointerId) return
        if (d.moved) suppressClick.current = true
        drag.current = null
        setDragging(false)
      }}
      onPointerCancel={() => {
        // The browser took the gesture (a vertical scroll): leave the item where it is.
        drag.current = null
        setDragging(false)
      }}
      onClickCapture={(e) => {
        if (suppressClick.current) {
          suppressClick.current = false
          e.preventDefault()
          e.stopPropagation()
        }
      }}
      onKeyDown={(e) => {
        let dx = 0
        let dy = 0
        if (e.key === 'ArrowLeft') dx = -STEP
        else if (e.key === 'ArrowRight') dx = STEP
        else if (e.key === 'ArrowUp') dy = -STEP
        else if (e.key === 'ArrowDown') dy = STEP
        else return
        e.preventDefault()
        lift()
        setPos((p) => clamp(p.x + dx, p.y + dy, p))
      }}
      onDragStart={(e) => e.preventDefault()}
    >
      {children}
    </div>
  )
}
