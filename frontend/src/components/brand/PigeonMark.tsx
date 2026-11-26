import { useId } from 'react'
import { motion } from 'motion/react'
import { usePrefersReducedMotion } from '../../lib/usePrefersReducedMotion'

/**
 * Original mark: a geometric carrier pigeon in flight, side profile, built
 * from two flat shapes — a beak-to-forked-tail body and one swept-back wing
 * layered over the shoulder — on a 24-unit grid, so it stays legible at
 * favicon size. Defined once and reused at every scale (favicon, sidebar,
 * login hero) instead of hand-tracing a second path per size.
 */
const BODY_24 =
  'M23 13 L18 9 L13 7 L5 8 L0 4 L5 11 L0.5 15 L9 14 L12 19 L17 16 L21 15 Z'
const WING_24 = 'M15 7.5 L16 1 L9 4 L11.5 6.5 Z'

/** Small mark for the sidebar header, next to the "Fleet & Delivery" wordmark. */
export function PigeonMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d={BODY_24} />
      <path d={WING_24} />
    </svg>
  )
}

// Same two shapes, scaled 7x into a 200x200 stage so the construction-line
// geometry below (circles, triangulation) has room to breathe around them
// without a second hand-authored path.
const BODY_200 =
  'M175 105 L140 77 L105 63 L49 70 L14 42 L49 91 L17.5 119 L77 112 L98 147 L133 126 L161 119 Z'
const WING_200 = 'M119 66.5 L126 21 L77 42 L94.5 59.5 Z'

const CONSTRUCTION_LINES: Array<{ d: string; delay: number }> = [
  { d: 'M100 10 L100 190', delay: 0 },
  { d: 'M10 100 L190 100', delay: 0.04 },
  { d: 'M100 100 m-90 0 a90 90 0 1 0 180 0 a90 90 0 1 0 -180 0', delay: 0.08 },
  { d: 'M100 100 m-55 0 a55 55 0 1 0 110 0 a55 55 0 1 0 -110 0', delay: 0.14 },
  { d: 'M175 105 L14 42', delay: 0.2 },
  { d: 'M175 105 L17.5 119', delay: 0.24 },
  { d: 'M126 21 L100 100', delay: 0.3 },
  { d: 'M14 42 L17.5 119', delay: 0.34 },
  { d: 'M98 147 L175 105', delay: 0.4 },
]

/**
 * Large composition for the login showcase panel: thin construction lines
 * (triangulation + guide circles, like a technical build sheet) draw in
 * first, then the solid silhouette fades/scales in on top. Grain comes from
 * a self-contained feTurbulence filter rather than a shared asset.
 */
export function PigeonHeroMark({ className }: { className?: string }) {
  const prefersReducedMotion = usePrefersReducedMotion()
  const grainId = useId()

  const lineInitial = prefersReducedMotion ? undefined : { pathLength: 0, opacity: 0 }
  const lineAnimate = { pathLength: 1, opacity: 0.4 }
  const linesDone = 0.4 + 0.9 // last stagger delay + its draw duration

  return (
    <svg
      viewBox="0 0 200 200"
      className={className}
      aria-hidden="true"
      style={{ overflow: 'visible' }}
    >
      <defs>
        <filter id={grainId}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" result="noise" />
          <feColorMatrix
            in="noise"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.6 0"
          />
        </filter>
      </defs>

      <rect width="200" height="200" filter={`url(#${grainId})`} opacity={0.05} fill="#ffffff" />

      <g stroke="var(--color-accent)" strokeWidth={0.75} fill="none">
        {CONSTRUCTION_LINES.map((line) => (
          <motion.path
            key={line.d}
            d={line.d}
            initial={lineInitial}
            animate={lineAnimate}
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: 0.9, delay: line.delay, ease: 'easeInOut' }
            }
          />
        ))}
      </g>

      <motion.g
        fill="#ffffff"
        initial={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={
          prefersReducedMotion
            ? { duration: 0 }
            : { duration: 0.5, delay: linesDone, ease: 'easeOut' }
        }
        style={{ transformOrigin: '100px 100px' }}
      >
        <path d={BODY_200} />
        <path d={WING_200} />
      </motion.g>
    </svg>
  )
}
