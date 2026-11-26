import { useEffect, useRef } from 'react'
import { motion, useAnimation } from 'motion/react'
import type { LucideIcon } from 'lucide-react'
import { usePrefersReducedMotion } from '../../lib/usePrefersReducedMotion'
import { cx } from '../../lib/utils'
import { TONE_BG_CLASS, TONE_TEXT_CLASS, type Tone } from '../../lib/toneClasses'

export type StatusIconKind = 'truck' | 'clock' | 'shake' | 'check' | 'wrench' | 'pulse'

/**
 * Per-kind keyframes, transform/opacity only (per the motion spec: 200-600ms,
 * no layout-affecting properties). "truck" is the only one that loops —
 * every other kind plays once per trigger (mount, then again on hover).
 */
const VARIANTS: Record<StatusIconKind, { keyframes: Record<string, unknown[]>; duration: number }> = {
  truck: { keyframes: { x: [0, 2, 0, -1, 0], rotate: [0, -2, 0, 1, 0] }, duration: 0.6 },
  clock: { keyframes: { rotate: [0, 360] }, duration: 0.5 },
  shake: { keyframes: { x: [0, -3, 3, -2, 2, 0] }, duration: 0.4 },
  check: { keyframes: { scale: [0.5, 1.15, 1], opacity: [0, 1, 1] }, duration: 0.5 },
  wrench: { keyframes: { rotate: [0, -18, 18, -9, 9, 0] }, duration: 0.5 },
  pulse: { keyframes: { scale: [1, 1.08, 1] }, duration: 0.6 },
}

export function AnimatedStatusIcon({
  icon: Icon,
  kind,
  tone,
  value,
  isLoading,
}: {
  icon: LucideIcon
  kind: StatusIconKind
  tone: Tone
  value: number
  isLoading: boolean
}) {
  const prefersReducedMotion = usePrefersReducedMotion()
  const iconControls = useAnimation()
  const bgControls = useAnimation()
  const previousValue = useRef(value)
  const mounted = useRef(false)

  const variant = VARIANTS[kind]
  const loops = kind === 'truck' && value > 0

  function play() {
    if (prefersReducedMotion) return
    if (loops) {
      iconControls.start({
        ...variant.keyframes,
        transition: { duration: variant.duration, repeat: Infinity, ease: 'easeInOut' },
      })
    } else {
      iconControls.start({
        ...variant.keyframes,
        transition: { duration: variant.duration, ease: 'easeInOut' },
      })
    }
  }

  // Play once on load, once the loading skeleton gives way to a real value.
  useEffect(() => {
    if (!isLoading) play()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fires once per loading->loaded transition, not on every render
  }, [isLoading])

  // Re-trigger the truck's loop decision when its count crosses 0 either way.
  useEffect(() => {
    if (!isLoading) play()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentionally scoped to the loop on/off condition
  }, [loops])

  // Background glow when the count changes (not on first mount).
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true
      previousValue.current = value
      return
    }
    if (value !== previousValue.current) {
      previousValue.current = value
      if (!prefersReducedMotion) {
        bgControls.start({ opacity: [1, 0.55, 1], transition: { duration: 0.4, ease: 'easeInOut' } })
      }
    }
  }, [value, bgControls, prefersReducedMotion])

  return (
    <motion.span
      className={cx(
        'flex size-9 shrink-0 items-center justify-center rounded-md',
        TONE_BG_CLASS[tone],
      )}
      animate={bgControls}
      onHoverStart={() => play()}
    >
      <motion.span className="flex" animate={iconControls} style={{ transformOrigin: 'center' }}>
        <Icon aria-hidden className={cx('size-4', TONE_TEXT_CLASS[tone])} />
      </motion.span>
    </motion.span>
  )
}
