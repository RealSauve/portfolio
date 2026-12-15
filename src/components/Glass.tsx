import { forwardRef, type HTMLAttributes, type PointerEventHandler } from 'react'

type Props = HTMLAttributes<HTMLDivElement> & {
  as?: 'div'
  pill?: boolean
}

export function glassPointerProps(): {
  onPointerMove: PointerEventHandler<HTMLElement>
  onPointerLeave: PointerEventHandler<HTMLElement>
} {
  return {
    onPointerMove: (e) => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      const el = e.currentTarget as HTMLElement
      const rect = el.getBoundingClientRect()
      const x = ((e.clientX - rect.left) / rect.width) * 100
      const y = ((e.clientY - rect.top) / rect.height) * 100
      el.style.setProperty('--mx', `${x}%`)
      el.style.setProperty('--my', `${y}%`)
    },
    onPointerLeave: (e) => {
      const el = e.currentTarget as HTMLElement
      el.style.setProperty('--mx', '25%')
      el.style.setProperty('--my', '0%')
    },
  }
}

export const GlassPanel = forwardRef<HTMLDivElement, Props>(function GlassPanel(
  { className = '', pill = false, children, ...rest },
  ref,
) {
  const ptr = glassPointerProps()
  return (
    <div
      ref={ref}
      className={`glass ${pill ? 'glass-pill' : ''} ${className}`}
      {...ptr}
      {...rest}
    >
      {children}
    </div>
  )
})
