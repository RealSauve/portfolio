import { useRef, useState, type ReactNode } from 'react'
import type React from 'react'
import { MotionConfig, Reorder } from 'framer-motion'

export type SwapItem = {
  id: string
  node: ReactNode
  /** Spoken name; when set, the item itself takes keyboard focus. */
  label?: string
}

type Props = {
  items: SwapItem[]
  className?: string
  itemClassName?: string
}

// Phones: a row whose items swap places when you drag one past another.
// The dragged item follows your finger; the others slide over to make room,
// and on release it settles into its new slot. Swipes that start vertically
// still scroll the page (touch-action: pan-y). A drag never fires the tap
// underneath it. Keyboard: arrow left/right moves the focused item.
export default function SwapRow({ items, className = '', itemClassName = '' }: Props) {
  const [order, setOrder] = useState(() => items.map((i) => i.id))
  const byId = new Map(items.map((i) => [i.id, i]))
  const dragged = useRef(false)

  const move = (id: string, dir: -1 | 1) => {
    setOrder((o) => {
      const from = o.indexOf(id)
      const to = from + dir
      if (to < 0 || to >= o.length) return o
      const next = [...o]
      ;[next[from], next[to]] = [next[to], next[from]]
      return next
    })
  }

  return (
    <MotionConfig reducedMotion="user">
      <Reorder.Group as="div" axis="x" values={order} onReorder={setOrder} className={className}>
        {order.map((id) => {
          const item = byId.get(id)
          if (!item) return null
          return (
            <Reorder.Item
              as="div"
              key={id}
              value={id}
              className={`m-swap ${itemClassName}`}
              style={{ touchAction: 'pan-y' }}
              whileDrag={{ scale: 1.05, zIndex: 30, filter: 'drop-shadow(0 14px 20px rgba(0,0,0,0.18))' }}
              transition={{ type: 'spring', stiffness: 500, damping: 40 }}
              tabIndex={item.label ? 0 : undefined}
              role={item.label ? 'group' : undefined}
              aria-label={item.label ? `${item.label}. Use the left and right arrow keys to swap places.` : undefined}
              onDragStart={() => {
                dragged.current = true
              }}
              onPointerDown={() => {
                dragged.current = false
              }}
              onClickCapture={(e: React.MouseEvent) => {
                if (dragged.current) {
                  dragged.current = false
                  e.preventDefault()
                  e.stopPropagation()
                }
              }}
              onKeyDown={(e: React.KeyboardEvent) => {
                if (e.key === 'ArrowLeft') move(id, -1)
                else if (e.key === 'ArrowRight') move(id, 1)
                else return
                e.preventDefault()
              }}
            >
              {item.node}
            </Reorder.Item>
          )
        })}
      </Reorder.Group>
    </MotionConfig>
  )
}
