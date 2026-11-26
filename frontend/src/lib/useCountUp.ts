import { useEffect, useState } from 'react'
import { usePrefersReducedMotion } from './usePrefersReducedMotion'

/** Animates from 0 to `target` whenever `target` changes — e.g. once a KPI's real count loads. */
export function useCountUp(target: number, durationMs = 600): number {
  const prefersReducedMotion = usePrefersReducedMotion()
  const [value, setValue] = useState(prefersReducedMotion ? target : 0)

  useEffect(() => {
    const effectiveDuration = prefersReducedMotion ? 0 : durationMs
    let frame: number
    const start = performance.now()

    function tick(now: number) {
      const progress = effectiveDuration === 0 ? 1 : Math.min(1, (now - start) / effectiveDuration)
      setValue(Math.round(target * progress))
      if (progress < 1) frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [target, durationMs, prefersReducedMotion])

  return value
}
