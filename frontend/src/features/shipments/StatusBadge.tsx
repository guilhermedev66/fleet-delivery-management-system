import { useTranslation } from 'react-i18next'
import { cx } from '../../lib/utils'
import type { ShipmentStatus } from '../../lib/api/shipments'

type BadgeVariant = 'success' | 'danger' | 'warning' | 'neutral'

// Terminal-success -> green, terminal-failure/cancelled -> muted red,
// needs-attention -> amber, everything still in flight -> neutral blue.
const STATUS_VARIANT: Record<ShipmentStatus, BadgeVariant> = {
  Draft: 'neutral',
  ReadyForDispatch: 'neutral',
  Assigned: 'neutral',
  PickedUp: 'neutral',
  InTransit: 'neutral',
  OutForDelivery: 'neutral',
  Delivered: 'success',
  DeliveryFailed: 'danger',
  Rescheduled: 'warning',
  Returned: 'danger',
  Cancelled: 'danger',
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  success: 'bg-[var(--badge-success-bg)] text-[var(--badge-success-text)]',
  danger: 'bg-[var(--badge-danger-bg)] text-[var(--badge-danger-text)]',
  warning: 'bg-[var(--badge-warning-bg)] text-[var(--badge-warning-text)]',
  neutral: 'bg-[var(--badge-neutral-bg)] text-[var(--badge-neutral-text)]',
}

export function ShipmentStatusBadge({ status }: { status: ShipmentStatus }) {
  const { t } = useTranslation()
  return (
    <span
      className={cx(
        'inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
        VARIANT_CLASSES[STATUS_VARIANT[status]],
      )}
    >
      <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-current" />
      {t(`shipmentStatus.${status}`)}
    </span>
  )
}
