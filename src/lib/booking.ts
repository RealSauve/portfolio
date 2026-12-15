/** Opens the booking popup from anywhere (dock, calendar widget). */
const EVENT = 'open-booking'

export function openBooking() {
  window.dispatchEvent(new CustomEvent(EVENT))
}

export function onOpenBooking(fn: () => void) {
  window.addEventListener(EVENT, fn)
  return () => window.removeEventListener(EVENT, fn)
}

/** Let ctrl/cmd/middle-clicks open the real link in a new tab as usual. */
export function isPlainClick(e: { button: number; metaKey: boolean; ctrlKey: boolean; shiftKey: boolean; altKey: boolean }) {
  return e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey
}
