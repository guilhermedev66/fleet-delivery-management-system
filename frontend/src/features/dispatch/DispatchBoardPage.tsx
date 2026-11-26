import { AnimatePresence, motion } from 'motion/react'
import { Inbox, Loader2, Wifi, WifiOff, type LucideIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { formatTime } from '../../lib/intl'
import { cx } from '../../lib/utils'
import { usePrefersReducedMotion } from '../../lib/usePrefersReducedMotion'
import { TONE_BG_CLASS, TONE_TEXT_CLASS, type Tone } from '../../lib/toneClasses'
import { describeEvent } from './eventDescriptions'
import { useDispatchEvents, type ConnectionStatus } from './useDispatchEvents'

const STATUS_LABEL_KEY: Record<ConnectionStatus, string> = {
  connecting: 'dispatch.statusConnecting',
  connected: 'dispatch.statusConnected',
  reconnecting: 'dispatch.statusReconnecting',
  disconnected: 'dispatch.statusDisconnected',
}

const STATUS_ICON: Record<ConnectionStatus, LucideIcon> = {
  connecting: Loader2,
  connected: Wifi,
  reconnecting: Loader2,
  disconnected: WifiOff,
}

const STATUS_TONE: Record<ConnectionStatus, Tone> = {
  connecting: 'warning',
  connected: 'success',
  reconnecting: 'warning',
  disconnected: 'danger',
}

function ConnectionIndicator({ status }: { status: ConnectionStatus }) {
  const { t } = useTranslation()
  const prefersReducedMotion = usePrefersReducedMotion()
  const StatusIcon = STATUS_ICON[status]
  const tone = STATUS_TONE[status]
  const spinning = status === 'connecting' || status === 'reconnecting'

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center gap-2 text-sm text-[var(--color-text-muted)]"
    >
      <span className="relative flex size-4 items-center justify-center">
        {status === 'connected' && !prefersReducedMotion && (
          <motion.span
            aria-hidden
            className="absolute inline-flex size-4 rounded-full bg-[var(--badge-success-text)]"
            animate={{ opacity: [0.5, 0], scale: [1, 1.8] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeOut' }}
          />
        )}
        <StatusIcon
          aria-hidden
          className={cx('relative size-4', TONE_TEXT_CLASS[tone], spinning && 'animate-spin')}
        />
      </span>
      {t(STATUS_LABEL_KEY[status])}
    </div>
  )
}

export function DispatchBoardPage() {
  const { t, i18n } = useTranslation()
  const { events, status } = useDispatchEvents()
  const latestEvent = events[0]
  const prefersReducedMotion = usePrefersReducedMotion()

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-medium">{t('dispatch.title')}</h1>
        <ConnectionIndicator status={status} />
        {/* Visually hidden: announces each new event without re-reading the whole list. */}
        <span className="sr-only" role="status" aria-live="polite">
          {latestEvent ? describeEvent(latestEvent, t).label : ''}
        </span>
      </div>

      <p className="text-sm text-[var(--color-text-muted)]">
        {t('dispatch.descriptionPrefix')}{' '}
        <Link to="/shipments" className="text-[var(--color-text)] underline">
          {t('dispatch.descriptionLink')}
        </Link>
        {t('dispatch.descriptionSuffix')}
      </p>

      {events.length === 0 && (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-[var(--color-border)] p-10 text-center">
          {status === 'connected' ? (
            <>
              <Inbox aria-hidden className="size-8 text-[var(--color-text-muted)]" />
              <p className="text-sm text-[var(--color-text-muted)]">{t('dispatch.noActivityYet')}</p>
            </>
          ) : (
            <>
              <Loader2 aria-hidden className="size-8 animate-spin text-[var(--color-text-muted)]" />
              <p className="text-sm text-[var(--color-text-muted)]">{t('dispatch.waitingToConnect')}</p>
            </>
          )}
        </div>
      )}

      {events.length > 0 && (
        <ul className="flex flex-col gap-2">
          <AnimatePresence initial={false}>
            {events.map((event) => {
              const { label, subject, icon: EventIcon, tone } = describeEvent(event, t)
              const shipmentId =
                typeof event.data.shipmentId === 'string' ? event.data.shipmentId : undefined

              const row = (
                <div className="relative flex items-center gap-3 overflow-hidden rounded-lg border border-[var(--color-border)] px-4 py-3 hover:bg-[var(--color-bg-subtle)]">
                  {/* One-shot highlight: fades out over ~1.5s, triggered once per mount (i.e. once per new event). */}
                  <motion.span
                    aria-hidden
                    className={cx('absolute inset-0', TONE_BG_CLASS[tone])}
                    initial={{ opacity: prefersReducedMotion ? 0 : 0.5 }}
                    animate={{ opacity: 0 }}
                    transition={{ duration: prefersReducedMotion ? 0 : 1.5 }}
                  />
                  <EventIcon aria-hidden className={cx('relative size-4 shrink-0', TONE_TEXT_CLASS[tone])} />
                  <div className="relative flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="text-sm font-medium">{label}</span>
                    <span className="truncate text-xs text-[var(--color-text-muted)]">{subject}</span>
                  </div>
                  <span className="relative shrink-0 text-xs text-[var(--color-text-muted)]">
                    {formatTime(event.occurredAt, i18n.language)}
                  </span>
                </div>
              )

              return (
                <motion.li
                  key={event.receivedId}
                  layout
                  initial={prefersReducedMotion ? false : { opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                  transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
                >
                  {shipmentId ? <Link to={`/shipments/${shipmentId}`}>{row}</Link> : row}
                </motion.li>
              )
            })}
          </AnimatePresence>
        </ul>
      )}
    </div>
  )
}
