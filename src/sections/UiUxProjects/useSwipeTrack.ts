import { useCallback, useEffect, useRef, type RefObject } from 'react'

/**
 * Thumb-drag for the project row on phones and tablets, modelled on the reference carousel
 * (Swiper with speed 500, slidesPerView 'auto'):
 *  - the row follows the finger 1:1; nothing else changes while dragging
 *  - on release it glides to a card in 500ms (ease); a quick flick moves one card,
 *    a slow drag moves only past the halfway point, otherwise it springs back
 *  - past either end it stretches with resistance and springs back
 * Vertical swipes are left to the page (touch-action: pan-y), so scrolling still works.
 */

const SPEED = 500
const SHORT_SWIPE_MS = 300
const THRESHOLD = 5
const RESISTANCE = 0.85

type Options = {
  trackRef: RefObject<HTMLElement>
  enabled: boolean
  active: number
  count: number
  onChange: (index: number) => void
}

export function useSwipeTrack({ trackRef, enabled, active, count, onChange }: Options) {
  const activeRef = useRef(active)
  activeRef.current = active
  const didDrag = useRef(false)

  const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

  /** Translate (px, <= 0) that brings slide i to the row's left edge, clamped at the end. */
  const geometry = useCallback(() => {
    const track = trackRef.current
    if (!track || !track.children.length) return null
    const slides = Array.from(track.children) as HTMLElement[]
    const base = slides[0].offsetLeft
    const cs = getComputedStyle(track)
    const content = track.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)
    const last = slides[slides.length - 1]
    const total = last.offsetLeft - base + last.offsetWidth
    const maxT = Math.max(0, total - content)
    const translates = slides.map((s) => -Math.min(s.offsetLeft - base, maxT))
    return { translates, maxT }
  }, [trackRef])

  const apply = useCallback(
    (x: number, animate: boolean) => {
      const track = trackRef.current
      if (!track) return
      track.style.transition = animate && !reducedMotion() ? `transform ${SPEED}ms ease` : 'none'
      track.style.transform = `translate3d(${x}px, 0, 0)`
    },
    [trackRef],
  )

  // Glide to the active card whenever it changes; snap without animation on resize.
  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    if (!enabled) {
      track.style.transition = ''
      track.style.transform = ''
      return
    }
    const g = geometry()
    if (g) apply(g.translates[active], true)
  }, [enabled, active, geometry, apply, trackRef])

  useEffect(() => {
    if (!enabled) return
    const onResize = () => {
      const g = geometry()
      if (g) apply(g.translates[activeRef.current], false)
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [enabled, geometry, apply])

  // Pointer handling
  useEffect(() => {
    const track = trackRef.current
    if (!track || !enabled) return

    let state: 'idle' | 'pending' | 'dragging' | 'ignored' = 'idle'
    let id = -1
    let startX = 0
    let startY = 0
    let startT = 0
    let base = 0
    let current = 0
    let g: ReturnType<typeof geometry> = null

    const currentTranslate = () => new DOMMatrixReadOnly(getComputedStyle(track).transform).m41

    const resist = (t: number) => {
      if (!g) return t
      if (t > 0) return (1 + t) ** RESISTANCE - 1
      if (t < -g.maxT) return -g.maxT - ((1 + (-g.maxT - t)) ** RESISTANCE - 1)
      return t
    }

    const down = (e: PointerEvent) => {
      if (e.button !== 0 || state === 'dragging') return
      g = geometry()
      if (!g) return
      state = 'pending'
      id = e.pointerId
      startX = e.clientX
      startY = e.clientY
      startT = performance.now()
      didDrag.current = false
    }

    const move = (e: PointerEvent) => {
      if (e.pointerId !== id) return
      const dx = e.clientX - startX
      const dy = e.clientY - startY
      if (state === 'pending') {
        if (Math.abs(dx) < THRESHOLD && Math.abs(dy) < THRESHOLD) return
        if (Math.abs(dy) > Math.abs(dx)) {
          state = 'ignored' // a vertical swipe: let the page scroll
          return
        }
        state = 'dragging'
        didDrag.current = true
        // grab the row where it is, even mid-glide
        base = currentTranslate()
        startX = e.clientX
        track.setPointerCapture(e.pointerId)
        track.classList.add('is-dragging')
      }
      if (state !== 'dragging') return
      e.preventDefault()
      current = resist(base + (e.clientX - startX))
      apply(current, false)
    }

    const finish = (e: PointerEvent, cancelled: boolean) => {
      if (e.pointerId !== id) return
      const wasDragging = state === 'dragging'
      state = 'idle'
      id = -1
      if (!wasDragging || !g) return
      track.classList.remove('is-dragging')
      if (track.hasPointerCapture(e.pointerId)) track.releasePointerCapture(e.pointerId)

      const from = activeRef.current
      const dx = current - base
      let target: number
      if (!cancelled && performance.now() - startT < SHORT_SWIPE_MS && Math.abs(dx) > THRESHOLD) {
        target = from + (dx < 0 ? 1 : -1) // quick flick: one card
      } else {
        // slow drag: settle on the nearest card (moves only past the halfway point)
        target = g.translates.reduce(
          (best, t, i) => (Math.abs(t - current) < Math.abs(g!.translates[best] - current) ? i : best),
          0,
        )
      }
      target = Math.min(Math.max(target, 0), count - 1)
      apply(g.translates[target], true)
      if (target !== from) onChange(target)
    }

    const up = (e: PointerEvent) => finish(e, false)
    const cancel = (e: PointerEvent) => finish(e, true)

    // A drag must not also count as a tap on the card underneath it.
    const click = (e: MouseEvent) => {
      if (didDrag.current) {
        e.preventDefault()
        e.stopPropagation()
        didDrag.current = false
      }
    }

    track.addEventListener('pointerdown', down)
    track.addEventListener('pointermove', move)
    track.addEventListener('pointerup', up)
    track.addEventListener('pointercancel', cancel)
    track.addEventListener('click', click, true)
    return () => {
      track.removeEventListener('pointerdown', down)
      track.removeEventListener('pointermove', move)
      track.removeEventListener('pointerup', up)
      track.removeEventListener('pointercancel', cancel)
      track.removeEventListener('click', click, true)
      track.classList.remove('is-dragging')
    }
  }, [enabled, count, geometry, apply, onChange, trackRef])
}
