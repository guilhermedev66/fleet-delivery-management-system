import { useTranslation } from 'react-i18next'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Card, CardContent } from '../../components/ui/card'
import { Separator } from '../../components/ui/separator'
import { useAuthStore } from '../auth/authStore'
import { AssignAction } from './detail/AssignAction'
import { DeliverAction } from './detail/DeliverAction'
import {
  InTransitAction,
  OutForDeliveryAction,
  PickupAction,
  ReadyForDispatchAction,
  RescheduleAction,
} from './detail/OneClickActions'
import { AttachProofOfDeliveryAction, ProofOfDeliveryPhoto } from './detail/ProofOfDelivery'
import { CancelAction, FailAction, ReturnAction } from './detail/ReasonActions'
import { ShipmentTimelineList } from './detail/ShipmentTimelineList'
import { AddressLines, AssignedVehicleLine, DetailCard, DetailSkeleton } from './detail/shared'
import { useShipment, useShipmentTimeline } from './hooks'
import { ShipmentStatusBadge } from './StatusBadge'

export function ShipmentDetailPage() {
  const { t } = useTranslation()
  const { id } = useParams<{ id: string }>()
  const user = useAuthStore((state) => state.user)
  const shipmentQuery = useShipment(id)
  const timelineQuery = useShipmentTimeline(id)

  if (!id) {
    return <Navigate to="/shipments" replace />
  }

  if (shipmentQuery.isLoading) {
    return <DetailSkeleton />
  }

  if (shipmentQuery.isError || !shipmentQuery.data) {
    return (
      <div className="flex flex-col gap-3">
        <p role="alert" className="text-sm text-[var(--color-danger)]">
          {t('shipments.couldntLoadShipment')}
        </p>
        <Link to="/shipments" className="w-fit text-sm text-[var(--color-text)] underline">
          {t('shipments.backToShipments')}
        </Link>
      </div>
    )
  }

  const shipment = shipmentQuery.data
  const isDispatcher = user?.role === 'Dispatcher' || user?.role === 'Admin'
  const isOwningDriver = user?.role === 'Driver' && shipment.assignedDriverId === user.id
  const showActions =
    isDispatcher &&
    (shipment.status === 'Draft' ||
      shipment.status === 'ReadyForDispatch' ||
      shipment.status === 'Assigned' ||
      shipment.status === 'DeliveryFailed' ||
      shipment.status === 'Rescheduled')
  const showDriverActions =
    isOwningDriver &&
    (shipment.status === 'Assigned' ||
      shipment.status === 'PickedUp' ||
      shipment.status === 'InTransit' ||
      shipment.status === 'OutForDelivery')
  const showAttachProofOfDelivery =
    isOwningDriver && shipment.status === 'Delivered' && !shipment.hasProofOfDelivery

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-medium">{shipment.trackingNumber}</h1>
          <p className="text-sm text-[var(--color-text-muted)]">{t('shipments.detailsLabel')}</p>
        </div>
        <ShipmentStatusBadge status={shipment.status} />
      </div>

      <Separator />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <DetailCard title={t('shipments.recipient')}>
          <p className="text-sm">{shipment.recipientName}</p>
          <p className="text-sm text-[var(--color-text-muted)]">{shipment.recipientPhone}</p>
        </DetailCard>
        <DetailCard title={t('shipments.assignedDriver')}>
          <p className="text-sm">{shipment.assignedDriverId ?? t('shipments.notYetAssigned')}</p>
          {shipment.assignedVehicleId && (
            <AssignedVehicleLine vehicleId={shipment.assignedVehicleId} />
          )}
        </DetailCard>
        <DetailCard title={t('shipments.origin')}>
          <AddressLines address={shipment.origin} />
        </DetailCard>
        <DetailCard title={t('shipments.destination')}>
          <AddressLines address={shipment.destination} />
        </DetailCard>
      </div>

      {shipment.hasProofOfDelivery && (
        <div className="flex flex-col gap-3">
          <h2 className="text-sm font-medium">{t('shipments.proofOfDelivery')}</h2>
          <Card className="w-fit">
            <CardContent>
              <ProofOfDeliveryPhoto shipmentId={shipment.id} />
            </CardContent>
          </Card>
        </div>
      )}

      {(showActions || showDriverActions || showAttachProofOfDelivery) && (
        <div className="flex flex-col gap-3">
          <h2 className="text-sm font-medium">{t('shipments.actions')}</h2>
          <div className="flex flex-wrap gap-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-subtle)] p-4">
            {isDispatcher && (shipment.status === 'Draft' || shipment.status === 'Rescheduled') && (
              <ReadyForDispatchAction shipment={shipment} />
            )}
            {isDispatcher && shipment.status === 'ReadyForDispatch' && (
              <AssignAction shipment={shipment} />
            )}
            {isDispatcher && shipment.status === 'DeliveryFailed' && (
              <RescheduleAction shipment={shipment} />
            )}
            {isDispatcher &&
              (shipment.status === 'DeliveryFailed' || shipment.status === 'Rescheduled') && (
                <ReturnAction shipment={shipment} />
              )}
            {isDispatcher &&
              (shipment.status === 'Draft' ||
                shipment.status === 'ReadyForDispatch' ||
                shipment.status === 'Assigned') && <CancelAction shipment={shipment} />}

            {isOwningDriver && shipment.status === 'Assigned' && (
              <PickupAction shipment={shipment} />
            )}
            {isOwningDriver && shipment.status === 'PickedUp' && (
              <InTransitAction shipment={shipment} />
            )}
            {isOwningDriver && shipment.status === 'InTransit' && (
              <OutForDeliveryAction shipment={shipment} />
            )}
            {isOwningDriver && shipment.status === 'OutForDelivery' && (
              <>
                <DeliverAction shipment={shipment} />
                <FailAction shipment={shipment} />
              </>
            )}
            {showAttachProofOfDelivery && <AttachProofOfDeliveryAction shipment={shipment} />}
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3">
        <h2 className="text-sm font-medium">{t('shipments.timeline')}</h2>
        <ShipmentTimelineList query={timelineQuery} />
      </div>
    </div>
  )
}
