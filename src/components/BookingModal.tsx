import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { hero } from '../lib/content'
import { onOpenBooking } from '../lib/booking'

/**
 * Calendly booking page in a popup. Uses a native <dialog> so focus stays inside,
 * Escape closes it and the page behind can't be reached. Clicking the backdrop closes it.
 */
export default function BookingModal() {
  const dialogRef = useRef<HTMLDialogElement | null>(null)
  const [open, setOpen] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const { url, title, closeLabel, loading } = hero.booking

  const src = useMemo(() => {
    if (typeof window === 'undefined') return url
    const u = new URL(url)
    u.searchParams.set('embed_domain', window.location.host)
    u.searchParams.set('embed_type', 'PopupWidget')
    u.searchParams.set('hide_gdpr_banner', '1')
    return u.toString()
  }, [url])

  useEffect(() => onOpenBooking(() => setOpen(true)), [])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
      document.documentElement.classList.add('booking-open')
    }
    if (!open && dialog.open) dialog.close()
  }, [open])

  const close = () => setOpen(false)

  return createPortal(
    <dialog
      ref={dialogRef}
      className="booking-modal"
      aria-label={title}
      onClose={() => {
        setOpen(false)
        document.documentElement.classList.remove('booking-open')
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="booking-modal__panel">
        <button type="button" className="booking-modal__close" onClick={close} aria-label={closeLabel}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
        {!loaded && open && (
          <div className="booking-modal__loading" role="status">
            <span className="booking-modal__spinner" aria-hidden="true" />
            {loading}
          </div>
        )}
        {/* Mounted on first open only, so Calendly isn't loaded for visitors who never book. */}
        {(open || loaded) && (
          <iframe
            className="booking-modal__frame"
            src={src}
            title={title}
            onLoad={() => setLoaded(true)}
            allow="payment"
          />
        )}
      </div>
    </dialog>,
    document.body,
  )
}
