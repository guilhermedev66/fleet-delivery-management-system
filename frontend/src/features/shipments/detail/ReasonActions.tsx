import { type FormEvent, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { ShipmentResponse } from '../../../lib/api/shipments'
import { useCancelShipment, useFailShipment, useReturnShipment } from '../hooks'
import { ACTION_BUTTON_CLASS, ACTION_CARD_CLASS, ActionError, FIELD_CLASS } from './shared'

// -- Reason-required actions (Cancel, Return, Report Failed Delivery). -----

function ReasonForm({
  label,
  pendingLabel,
  fieldId,
  isPending,
  error,
  onSubmit,
}: {
  label: string
  pendingLabel: string
  fieldId: string
  isPending: boolean
  error: unknown
  onSubmit: (reason: string) => void
}) {
  const { t } = useTranslation()
  const [reason, setReason] = useState('')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!reason.trim()) return
    onSubmit(reason.trim())
  }

  return (
    <form onSubmit={handleSubmit} className={ACTION_CARD_CLASS}>
      <label htmlFor={fieldId} className="text-sm font-medium">
        {label} {t('shipments.action.reasonSuffix')}
      </label>
      <textarea
        id={fieldId}
        value={reason}
        onChange={(event) => setReason(event.target.value)}
        rows={2}
        className={FIELD_CLASS}
      />
      <button
        type="submit"
        disabled={isPending || !reason.trim()}
        className={`w-fit ${ACTION_BUTTON_CLASS}`}
      >
        {isPending ? pendingLabel : label}
      </button>
      <ActionError error={error} />
    </form>
  )
}

export function CancelAction({ shipment }: { shipment: ShipmentResponse }) {
  const { t } = useTranslation()
  const mutation = useCancelShipment(shipment.id)
  return (
    <ReasonForm
      label={t('shipments.action.cancel')}
      pendingLabel={t('shipments.action.cancelling')}
      fieldId="reason-cancel"
      isPending={mutation.isPending}
      error={mutation.error}
      onSubmit={(reason) => mutation.mutate({ expectedVersion: shipment.version, reason })}
    />
  )
}

export function ReturnAction({ shipment }: { shipment: ShipmentResponse }) {
  const { t } = useTranslation()
  const mutation = useReturnShipment(shipment.id)
  return (
    <ReasonForm
      label={t('shipments.action.return')}
      pendingLabel={t('shipments.action.returning')}
      fieldId="reason-return"
      isPending={mutation.isPending}
      error={mutation.error}
      onSubmit={(reason) => mutation.mutate({ expectedVersion: shipment.version, reason })}
    />
  )
}

export function FailAction({ shipment }: { shipment: ShipmentResponse }) {
  const { t } = useTranslation()
  const mutation = useFailShipment(shipment.id)
  return (
    <ReasonForm
      label={t('shipments.action.reportFailedDelivery')}
      pendingLabel={t('shipments.action.reporting')}
      fieldId="reason-report-failed-delivery"
      isPending={mutation.isPending}
      error={mutation.error}
      onSubmit={(reason) => mutation.mutate({ expectedVersion: shipment.version, reason })}
    />
  )
}
