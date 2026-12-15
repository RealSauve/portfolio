import { useEffect, useRef, useState } from 'react'
import { hero } from '../lib/content'
import { glassPointerProps } from './Glass'

function formatTime(seconds: number) {
  const safe = Number.isFinite(seconds) && seconds > 0 ? seconds : 0
  const m = Math.floor(safe / 60)
  const s = Math.floor(safe % 60)
  return `${m}:${String(s).padStart(2, '0')}`
}

const FALLBACK_DURATION = 32

export default function MusicPlayerWidget({ className = '' }: { className?: string }) {
  const { music } = hero
  const tracks = music.tracks
  const ptr = glassPointerProps()
  const audioRef = useRef<HTMLAudioElement | null>(null)
  // Whether the next track should start playing as soon as it is loaded.
  const autoplayRef = useRef(false)
  const [index, setIndex] = useState(0)
  const [usingFallback, setUsingFallback] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [current, setCurrent] = useState(0)
  const [duration, setDuration] = useState(0)

  const track = tracks[index]
  // Read by the 'ended' listener, which is attached once.
  const indexRef = useRef(index)
  indexRef.current = index
  const src = usingFallback || !track.src ? music.fallbackSrc : track.src

  const goTo = (next: number, autoplay: boolean) => {
    autoplayRef.current = autoplay
    setIndex(((next % tracks.length) + tracks.length) % tracks.length)
    setUsingFallback(false)
    setCurrent(0)
    setDuration(0)
  }

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    const onTime = () => setCurrent(audio.currentTime)
    const onMeta = () => setDuration(Number.isFinite(audio.duration) ? audio.duration : 0)
    const onPlay = () => setPlaying(true)
    const onPause = () => setPlaying(false)
    const onEnded = () => {
      setPlaying(false)
      if (tracks.length > 1) {
        goTo(indexRef.current + 1, true)
      } else {
        audio.currentTime = 0
        setCurrent(0)
      }
    }
    // A track whose audio file has not been added yet falls back to the placeholder clip.
    const onError = () => {
      if (!audio.src.endsWith(music.fallbackSrc)) setUsingFallback(true)
    }

    audio.addEventListener('timeupdate', onTime)
    audio.addEventListener('loadedmetadata', onMeta)
    audio.addEventListener('durationchange', onMeta)
    audio.addEventListener('play', onPlay)
    audio.addEventListener('pause', onPause)
    audio.addEventListener('ended', onEnded)
    audio.addEventListener('error', onError)

    return () => {
      audio.removeEventListener('timeupdate', onTime)
      audio.removeEventListener('loadedmetadata', onMeta)
      audio.removeEventListener('durationchange', onMeta)
      audio.removeEventListener('play', onPlay)
      audio.removeEventListener('pause', onPause)
      audio.removeEventListener('ended', onEnded)
      audio.removeEventListener('error', onError)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // When the source changes (new track, or fallback), keep playing if we were playing.
  useEffect(() => {
    const audio = audioRef.current
    if (!audio || !autoplayRef.current) return
    void audio.play().catch(() => setPlaying(false))
  }, [src])

  const total = duration > 0 ? duration : FALLBACK_DURATION
  const progress = Math.min(100, Math.max(0, (current / total) * 100))

  const toggle = () => {
    const audio = audioRef.current
    if (!audio) return
    if (audio.paused) {
      autoplayRef.current = true
      void audio.play().catch(() => setPlaying(false))
    } else {
      autoplayRef.current = false
      audio.pause()
    }
  }

  const isPlaying = () => !!audioRef.current && !audioRef.current.paused

  // Like most players: "previous" restarts the song if it is more than 3s in.
  const previous = () => {
    const audio = audioRef.current
    if (!audio) return
    if (audio.currentTime > 3 || tracks.length < 2) {
      audio.currentTime = 0
      setCurrent(0)
    } else {
      goTo(index - 1, isPlaying())
    }
  }

  const next = () => goTo(index + 1, isPlaying())

  const subtitle = track.album ? `${track.artist} — ${track.album}` : track.artist

  return (
    <div
      className={`glass ${className}`}
      aria-label="Music player"
      style={{ width: 480, height: 225, borderRadius: 24 }}
      {...ptr}
    >
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          left: 25,
          top: 24,
          width: 108,
          height: 108,
          borderRadius: 16,
          overflow: 'hidden',
          backgroundColor: music.coverColor,
        }}
      >
        {track.cover && (
          <img
            key={track.cover}
            src={track.cover}
            alt=""
            draggable={false}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
        )}
      </div>

      <div
        style={{
          position: 'absolute',
          left: 154,
          top: 35,
          width: 301,
          fontSize: 20,
          lineHeight: 1,
          fontWeight: 600,
          color: '#252525',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
        title={track.title}
      >
        {track.title}
      </div>
      <div
        style={{
          position: 'absolute',
          left: 154,
          top: 62.5,
          width: 301,
          fontSize: 16,
          lineHeight: 1,
          color: '#8A8A8A',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {subtitle}
      </div>

      <button
        type="button"
        className="music-btn"
        aria-label="Previous track"
        onClick={previous}
        style={{
          position: 'absolute',
          left: 158,
          top: 96,
          width: 18,
          height: 18,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#4C4C4C',
        }}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M6 5h2.4v14H6zM19 5.6v12.8a.6.6 0 0 1-.92.5l-9.2-6.4a.6.6 0 0 1 0-1l9.2-6.4a.6.6 0 0 1 .92.5z" />
        </svg>
      </button>

      <button
        type="button"
        className="music-btn"
        aria-label={playing ? 'Pause' : 'Play'}
        onClick={toggle}
        style={{
          position: 'absolute',
          left: 215,
          top: 96,
          width: 18,
          height: 18,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#4C4C4C',
        }}
      >
        {playing ? (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <rect x="6" y="4.5" width="4" height="15" rx="1" />
            <rect x="14" y="4.5" width="4" height="15" rx="1" />
          </svg>
        ) : (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M7.6 4.9v14.2a.7.7 0 0 0 1.07.6l11.1-7.1a.7.7 0 0 0 0-1.2L8.67 4.3a.7.7 0 0 0-1.07.6z" />
          </svg>
        )}
      </button>

      <button
        type="button"
        className="music-btn"
        aria-label="Next track"
        onClick={next}
        style={{
          position: 'absolute',
          left: 269,
          top: 96,
          width: 18,
          height: 18,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#4C4C4C',
        }}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M15.6 5H18v14h-2.4zM5 5.6v12.8a.6.6 0 0 0 .92.5l9.2-6.4a.6.6 0 0 0 0-1L5.92 5.1a.6.6 0 0 0-.92.5z" />
        </svg>
      </button>

      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          left: 25,
          top: 151,
          width: 430,
          height: 6,
          borderRadius: 3,
          background: '#E2E2E2',
          overflow: 'hidden',
        }}
      >
        <div style={{ width: `${progress}%`, height: '100%', borderRadius: 3, background: '#252525' }} />
      </div>

      <span
        style={{
          position: 'absolute',
          left: 25,
          top: 166,
          fontSize: 13,
          lineHeight: 1,
          color: '#A3A3A3',
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {formatTime(current)}
      </span>
      <span
        style={{
          position: 'absolute',
          right: 25,
          top: 166,
          fontSize: 13,
          lineHeight: 1,
          color: '#A3A3A3',
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        -{formatTime(total - current)}
      </span>

      <audio ref={audioRef} src={src} preload="metadata" style={{ display: 'none' }} />
    </div>
  )
}
