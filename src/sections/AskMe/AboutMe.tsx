import { useEffect, useMemo, useRef, useState } from 'react'
import copyData from '../../../content/about.json'

type Photo = { src: string; alt: string; position?: string }
type AboutMeCopy = { label: string; headline?: string; paragraphs: string[]; photos: Photo[] }

const copy = (copyData as unknown as { aboutMe: AboutMeCopy }).aboutMe

const TILE_COLS = 6
const TILE_ROWS = 4
const MIN_GENERATING_MS = 1100

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Shimmering dot field shown while a photo "generates". */
function useGeneratingCanvas(canvasRef: React.RefObject<HTMLCanvasElement | null>, active: boolean) {
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !active || prefersReducedMotion()) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const STEP = 7
    let raf = 0
    let w = 0
    let h = 0
    const seeds: number[] = []

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      seeds.length = 0
      const count = Math.ceil(w / STEP) * Math.ceil(h / STEP)
      for (let i = 0; i < count; i++) seeds.push(Math.random() * Math.PI * 2)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    const draw = (now: number) => {
      const t = now / 1000
      ctx.clearRect(0, 0, w, h)
      const cols = Math.ceil(w / STEP)
      const rows = Math.ceil(h / STEP)
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = c * STEP + STEP / 2
          const y = r * STEP + STEP / 2
          // A slow diagonal wave plus per-dot twinkle, like noise being resolved.
          const wave = Math.sin(x * 0.018 + y * 0.012 - t * 2.2) * 0.5 + 0.5
          const twinkle = Math.sin(t * 3.1 + (seeds[r * cols + c] ?? 0)) * 0.5 + 0.5
          const a = 0.04 + 0.22 * wave * twinkle
          ctx.fillStyle = `rgba(17,17,17,${a.toFixed(3)})`
          ctx.fillRect(x - 1, y - 1, 2, 2)
        }
      }
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [canvasRef, active])
}

function GeneratedPhoto({ photo, className }: { photo: Photo; className: string }) {
  const rootRef = useRef<HTMLDivElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [seen, setSeen] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const delays = useMemo(() => Array.from({ length: TILE_COLS * TILE_ROWS }, () => Math.random() * 1200), [])

  // Start once the photo scrolls into view.
  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true)
          io.disconnect()
        }
      },
      { threshold: 0.2 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Generate for a moment, then reveal (immediately for reduced motion).
  useEffect(() => {
    if (!seen || !loaded) return
    const t = window.setTimeout(() => setRevealed(true), prefersReducedMotion() ? 0 : MIN_GENERATING_MS)
    return () => window.clearTimeout(t)
  }, [seen, loaded])

  useGeneratingCanvas(canvasRef, !revealed)

  return (
    <div ref={rootRef} className={`about-photo ${className}`} data-state={revealed ? 'done' : 'generating'}>
      <div role="img" aria-label={photo.alt} aria-busy={!revealed} className="about-photo__frame">
        <div className="about-photo__image">
          <div className="about-photo__tone">
            <img
              src={photo.src}
              alt=""
              loading="lazy"
              decoding="async"
              style={{ objectPosition: photo.position ?? '50% 50%' }}
              onLoad={() => setLoaded(true)}
              onError={() => setLoaded(true)}
              ref={(img) => {
                if (img?.complete && img.naturalWidth) setLoaded(true)
              }}
            />
          </div>
          <div className="about-photo__tiles" aria-hidden="true">
            {delays.map((d, i) => (
              <div key={i} style={{ transitionDelay: `${d}ms` }} />
            ))}
          </div>
        </div>
        <div className="about-photo__gen" aria-hidden="true">
          <canvas ref={canvasRef} />
        </div>
      </div>
    </div>
  )
}

export default function AboutMe() {
  const [left, middle, right] = copy.photos
  return (
    <div className="about-me">
      <div className="about-me__text">
        <p className="about-me__label">{copy.label}</p>
        <div className="about-me__copy">
          {copy.headline ? <h3 className="about-me__headline">{copy.headline}</h3> : null}
          <div className="about-me__body">
            {copy.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>
      </div>

      <div className="about-photos">
        <div className="about-photos__col">
          {left && <GeneratedPhoto photo={left} className="about-photo--short" />}
          <div className="about-photos__block" aria-hidden="true" />
        </div>
        {middle && <GeneratedPhoto photo={middle} className="about-photo--tall" />}
        <div className="about-photos__col">
          <div className="about-photos__block" aria-hidden="true" />
          {right && <GeneratedPhoto photo={right} className="about-photo--short" />}
        </div>
      </div>
    </div>
  )
}
