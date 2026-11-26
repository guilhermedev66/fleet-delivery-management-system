import { type FormEvent, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { TFunction } from 'i18next'
import { ApiError } from '../../../lib/api/client'
import { getApiErrorMessage } from '../../../lib/api/errorMessages'
import type { ShipmentResponse } from '../../../lib/api/shipments'
import { useAttachProofOfDelivery, useProofOfDeliveryPhoto } from '../hooks'
import { ACTION_BUTTON_CLASS, ACTION_CARD_CLASS, FIELD_CLASS } from './shared'

// -- Proof of Delivery: upload (Driver) and display (Driver/Dispatcher/Admin). --

function getProofOfDeliveryErrorMessage(t: TFunction, error: unknown): string {
  if (error instanceof ApiError) {
    if (error.problemType?.endsWith('shipment-proof-of-delivery-too-large')) {
      return t('shipments.action.photoTooLarge')
    }
    if (error.problemType?.endsWith('shipment-invalid-proof-of-delivery-content')) {
      return t('shipments.action.invalidPhoto')
    }
    if (error.problemType?.endsWith('shipment-proof-of-delivery-already-attached')) {
      return t('shipments.action.photoAlreadyAttached')
    }
    if (error.problemType?.endsWith('shipment-not-delivered')) {
      return t('shipments.action.mustBeDelivered')
    }
  }
  return getApiErrorMessage(t, error)
}

export function AttachProofOfDeliveryAction({ shipment }: { shipment: ShipmentResponse }) {
  const { t } = useTranslation()
  const [file, setFile] = useState<File | null>(null)
  const mutation = useAttachProofOfDelivery(shipment.id)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!file) return
    mutation.mutate(file)
  }

  return (
    <form onSubmit={handleSubmit} className={ACTION_CARD_CLASS}>
      <label htmlFor="pod-file" className="text-sm font-medium">
        {t('shipments.action.proofOfDeliveryPhoto')}
      </label>
      <input
        id="pod-file"
        type="file"
        accept="image/jpeg,image/png"
        onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        className={FIELD_CLASS}
      />
      <button
        type="submit"
        disabled={mutation.isPending || !file}
        className={`w-fit ${ACTION_BUTTON_CLASS}`}
      >
        {mutation.isPending ? t('shipments.action.uploading') : t('shipments.action.uploadPhoto')}
      </button>
      {mutation.isError && (
        <p role="alert" className="text-sm text-[var(--color-danger)]">
          {getProofOfDeliveryErrorMessage(t, mutation.error)}
        </p>
      )}
    </form>
  )
}

export function ProofOfDeliveryPhoto({ shipmentId }: { shipmentId: string }) {
  const { t } = useTranslation()
  const photoQuery = useProofOfDeliveryPhoto(shipmentId, true)
  const objectUrl = useMemo(
    () => (photoQuery.data ? URL.createObjectURL(photoQuery.data) : null),
    [photoQuery.data],
  )

  // Revoke whenever the URL changes (new photo, or unmount) — never while
  // it's still the one the <img> below is rendering.
  useEffect(() => {
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [objectUrl])

  if (photoQuery.isLoading) {
    return (
      <div className="h-48 w-full max-w-xs animate-pulse rounded-md bg-[var(--color-bg-subtle)]" />
    )
  }
  // A 404 here means the viewer isn't authorized to see it (or it's gone) —
  // the backend already enforces who can fetch it, so there's nothing to
  // show and nothing to explain.
  if (photoQuery.isError || !objectUrl) return null

  return (
    <img
      src={objectUrl}
      alt={t('shipments.proofOfDelivery')}
      className="max-h-64 w-full max-w-xs rounded-md border border-[var(--color-border)] object-contain"
    />
  )
}
