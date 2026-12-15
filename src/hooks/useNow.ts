import { useEffect, useState } from 'react'

export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    let interval: number | undefined
    let timeout: number | undefined

    const start = () => {
      setNow(new Date())
      interval = window.setInterval(() => setNow(new Date()), intervalMs)
    }

    if (intervalMs >= 1000) {
      // Align the first tick with the next whole second so clock ticks and
      // minute changes land where you expect them to.
      const delay = 1000 - (Date.now() % 1000)
      timeout = window.setTimeout(start, delay)
    } else {
      start()
    }

    return () => {
      if (timeout) window.clearTimeout(timeout)
      if (interval) window.clearInterval(interval)
    }
  }, [intervalMs])

  return now
}
