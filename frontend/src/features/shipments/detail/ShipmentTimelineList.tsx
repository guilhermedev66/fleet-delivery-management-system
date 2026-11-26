import type { UseQueryResult } from '@tanstack/react-query'
import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import type { ShipmentTimelineResponse } from '../../../lib/api/shipments'
import { formatDateTime } from '../../../lib/intl'
import { usePrefersReducedMotion } from '../../../lib/usePrefersReducedMotion'
import { Skeleton } from '../../../components/ui/skeleton'

export function ShipmentTimelineList({ query }: { query: UseQueryResult<ShipmentTimelineResponse> }) {
  const { t, i18n } = useTranslation()
  const prefersReducedMotion = usePrefersReducedMotion()

  if (query.isLoading) {
    return (
      <div className="flex flex-col gap-2">
        {Array.from({ length: 3 }).map((_, index) => (
          <Skeleton key={index} className="h-10 w-full rounded-md" />
        ))}
      </div>
    )
  }

  if (query.isError || !query.data) {
    return <p className="text-sm text-[var(--color-text-muted)]">{t('shipments.timelineCouldntLoad')}</p>
  }

  if (query.data.events.length === 0) {
    return <p className="text-sm text-[var(--color-text-muted)]">{t('shipments.noEventsYet')}</p>
  }

  return (
    <ol className="flex flex-col gap-4 border-l border-[var(--color-border)] pl-4">
      {query.data.events.map((event, index) => (
        <motion.li
          key={`${event.type}-${event.occurredAt}-${index}`}
          className="relative text-sm"
          initial={prefersReducedMotion ? false : { opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.2, delay: prefersReducedMotion ? 0 : index * 0.08 }}
        >
          <span
            aria-hidden
            className="absolute top-1 -left-[21px] size-2.5 rounded-full border-2 border-[var(--color-bg)] bg-[var(--color-text-muted)]"
          />
          <p className="font-medium">{t(`events.${event.type}`, { defaultValue: event.type })}</p>
          <p className="text-xs text-[var(--color-text-muted)]">
            {formatDateTime(event.occurredAt, i18n.language)}
          </p>
          {event.notes && <p className="text-xs text-[var(--color-text-muted)]">{event.notes}</p>}
        </motion.li>
      ))}
    </ol>
  )
}
