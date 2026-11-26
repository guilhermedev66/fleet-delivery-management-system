import type { UseMutationResult } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import type { ShipmentResponse } from '../../../lib/api/shipments'
import {
  useInTransitShipment,
  useOutForDeliveryShipment,
  usePickupShipment,
  useReadyForDispatch,
  useRescheduleShipment,
} from '../hooks'
import { ACTION_BUTTON_CLASS, ACTION_CARD_CLASS, ActionError } from './shared'

// -- One-click actions (Ready for Dispatch, Picked Up, In Transit, Out for
// Delivery, Reschedule) all send only `expectedVersion`. -------------------

function SimpleAction({
  label,
  pendingLabel,
  shipment,
  mutation,
}: {
  label: string
  pendingLabel: string
  shipment: ShipmentResponse
  mutation: UseMutationResult<ShipmentResponse, Error, string>
}) {
  return (
    <div className={ACTION_CARD_CLASS}>
      <button
        type="button"
        onClick={() => mutation.mutate(shipment.version)}
        disabled={mutation.isPending}
        className={ACTION_BUTTON_CLASS}
      >
        {mutation.isPending ? pendingLabel : label}
      </button>
      <ActionError error={mutation.error} />
    </div>
  )
}

export function ReadyForDispatchAction({ shipment }: { shipment: ShipmentResponse }) {
  const { t } = useTranslation()
  const mutation = useReadyForDispatch(shipment.id)
  return (
    <SimpleAction
      label={t('shipmentStatus.ReadyForDispatch')}
      pendingLabel={t('shipments.action.updating')}
      shipment={shipment}
      mutation={mutation}
    />
  )
}

export function PickupAction({ shipment }: { shipment: ShipmentResponse }) {
  const { t } = useTranslation()
  const mutation = usePickupShipment(shipment.id)
  return (
    <SimpleAction
      label={t('shipmentStatus.PickedUp')}
      pendingLabel={t('shipments.action.updating')}
      shipment={shipment}
      mutation={mutation}
    />
  )
}

export function InTransitAction({ shipment }: { shipment: ShipmentResponse }) {
  const { t } = useTranslation()
  const mutation = useInTransitShipment(shipment.id)
  return (
    <SimpleAction
      label={t('shipmentStatus.InTransit')}
      pendingLabel={t('shipments.action.updating')}
      shipment={shipment}
      mutation={mutation}
    />
  )
}

export function OutForDeliveryAction({ shipment }: { shipment: ShipmentResponse }) {
  const { t } = useTranslation()
  const mutation = useOutForDeliveryShipment(shipment.id)
  return (
    <SimpleAction
      label={t('shipmentStatus.OutForDelivery')}
      pendingLabel={t('shipments.action.updating')}
      shipment={shipment}
      mutation={mutation}
    />
  )
}

export function RescheduleAction({ shipment }: { shipment: ShipmentResponse }) {
  const { t } = useTranslation()
  const mutation = useRescheduleShipment(shipment.id)
  return (
    <SimpleAction
      label={t('shipments.action.reschedule')}
      pendingLabel={t('shipments.action.updating')}
      shipment={shipment}
      mutation={mutation}
    />
  )
}
