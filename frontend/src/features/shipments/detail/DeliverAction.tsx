import { type FormEvent, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { ShipmentResponse } from '../../../lib/api/shipments'
import { useDeliverShipment } from '../hooks'
import { ACTION_BUTTON_CLASS, ACTION_CARD_CLASS, ActionError, FIELD_CLASS } from './shared'

// -- Deliver: optional recipient name / notes. ------------------------------

export function DeliverAction({ shipment }: { shipment: ShipmentResponse }) {
  const { t } = useTranslation()
  const [recipientName, setRecipientName] = useState('')
  const [notes, setNotes] = useState('')
  const mutation = useDeliverShipment(shipment.id)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    mutation.mutate({
      expectedVersion: shipment.version,
      recipientName: recipientName.trim() || undefined,
      notes: notes.trim() || undefined,
    })
  }

  return (
    <form onSubmit={handleSubmit} className={ACTION_CARD_CLASS}>
      <div className="flex flex-col gap-1">
        <label htmlFor="deliver-recipient" className="text-sm font-medium">
          {t('shipments.action.recipientNameOptional')}
        </label>
        <input
          id="deliver-recipient"
          value={recipientName}
          onChange={(event) => setRecipientName(event.target.value)}
          className={FIELD_CLASS}
        />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="deliver-notes" className="text-sm font-medium">
          {t('shipments.action.notesOptional')}
        </label>
        <textarea
          id="deliver-notes"
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          rows={2}
          className={FIELD_CLASS}
        />
      </div>
      <button
        type="submit"
        disabled={mutation.isPending}
        className={`w-fit ${ACTION_BUTTON_CLASS}`}
      >
        {mutation.isPending ? t('shipments.action.delivering') : t('shipments.action.deliver')}
      </button>
      <ActionError error={mutation.error} />
    </form>
  )
}
