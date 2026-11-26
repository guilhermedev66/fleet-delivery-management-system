import {
  Ban,
  CalendarClock,
  CheckCircle2,
  PackageCheck,
  PackagePlus,
  Truck,
  Undo2,
  UserCheck,
  XCircle,
  type LucideIcon,
} from 'lucide-react'
import type { TFunction } from 'i18next'
import type { Tone } from '../../lib/toneClasses'
import type { DispatchFeedEvent } from './useDispatchEvents'

export type EventTone = Tone

// Every shipment integration event's `data` carries at least `shipmentId`;
// a few (ShipmentCreated) also carry `trackingNumber`, which reads better
// when present. Deliberately generic rather than one bespoke sentence per
// event type — the type list (see backend's ShipmentIntegrationEventRoutingKeys)
// already grows with the domain, and this stays correct without editing in
// lockstep. Labels live under the `events.*` translation key, keyed by the
// same event type string the backend sends.
const EVENT_ICON: Record<string, LucideIcon> = {
  ShipmentCreated: PackagePlus,
  ShipmentReadyForDispatch: PackagePlus,
  DriverAssigned: UserCheck,
  ShipmentPickedUp: PackageCheck,
  ShipmentInTransit: Truck,
  ShipmentOutForDelivery: Truck,
  DeliveryCompleted: CheckCircle2,
  DeliveryFailed: XCircle,
  DeliveryRescheduled: CalendarClock,
  ShipmentReturned: Undo2,
  ShipmentCancelled: Ban,
}

const EVENT_TONE: Record<string, EventTone> = {
  ShipmentCreated: 'neutral',
  ShipmentReadyForDispatch: 'neutral',
  DriverAssigned: 'neutral',
  ShipmentPickedUp: 'neutral',
  ShipmentInTransit: 'neutral',
  ShipmentOutForDelivery: 'neutral',
  DeliveryCompleted: 'success',
  DeliveryFailed: 'danger',
  DeliveryRescheduled: 'warning',
  ShipmentReturned: 'danger',
  ShipmentCancelled: 'danger',
}

export function describeEvent(
  event: DispatchFeedEvent,
  t: TFunction,
): {
  label: string
  subject: string
  icon: LucideIcon
  tone: EventTone
} {
  const label = t(`events.${event.type}`, { defaultValue: event.type })
  const trackingNumber =
    typeof event.data.trackingNumber === 'string' ? event.data.trackingNumber : undefined
  const shipmentId = typeof event.data.shipmentId === 'string' ? event.data.shipmentId : undefined

  return {
    label,
    subject: trackingNumber ?? shipmentId ?? '—',
    icon: EVENT_ICON[event.type] ?? PackagePlus,
    tone: EVENT_TONE[event.type] ?? 'neutral',
  }
}
