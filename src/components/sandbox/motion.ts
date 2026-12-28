import { useEffect, useRef, useState, useSyncExternalStore } from 'react'

const QUERY = '(prefers-reduced-motion: reduce)'

function subscribe(listener: () => void): () => void {
  const media = window.matchMedia(QUERY)
  media.addEventListener('change', listener)
  return () => media.removeEventListener('change', listener)
}

/** True when the visitor asked the system for less motion. Follows changes while the page is open. */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  )
}

/** easeOutExpo: fast at the start, a long soft landing. */
export function easeOutExpo(t: number): number {
  return t >= 1 ? 1 : 1 - 2 ** (-10 * t)
}

/**
 * A number that counts to its new value instead of jumping (easeOutExpo, 500 ms by default).
 * With reduced motion it changes at once.
 */
export function useAnimatedNumber(target: number, ms = 500): number {
  const reduced = useReducedMotion()
  const [shown, setShown] = useState(target)
  const latest = useRef(target)

  useEffect(() => {
    if (reduced || latest.current === target) {
      latest.current = target
      setShown(target)
      return
    }
    const from = latest.current
    const started = performance.now()
    let frame = 0
    const tick = (now: number) => {
      const t = Math.min(Math.max((now - started) / ms, 0), 1)
      latest.current = from + (target - from) * easeOutExpo(t)
      setShown(latest.current)
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    // Background tabs pause animation frames; make sure the real value always lands.
    const settle = window.setTimeout(() => {
      latest.current = target
      setShown(target)
    }, ms + 120)
    return () => {
      cancelAnimationFrame(frame)
      window.clearTimeout(settle)
    }
  }, [target, ms, reduced])

  return shown
}
