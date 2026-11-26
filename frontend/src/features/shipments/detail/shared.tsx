import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { ApiError } from '../../../lib/api/client'
import { getApiErrorMessage } from '../../../lib/api/errorMessages'
import type { Address } from '../../../lib/api/shipments'
import { useVehicle } from '../../vehicles/hooks'

export const ACTION_BUTTON_CLASS =
  'rounded-md bg-[var(--color-accent)] px-4 py-2 text-sm font-medium text-[var(--color-accent-text)] transition-opacity disabled:opacity-50'
export const ACTION_CARD_CLASS =
  'flex min-w-64 flex-col gap-2 rounded-md border border-[var(--color-border)] p-3'
export const FIELD_CLASS =
  'rounded-md border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-1.5 text-sm text-[var(--color-text)] outline-none focus:border-[var(--color-text)]'

export function ActionError({ error }: { error: unknown }) {
  const { t } = useTranslation()
  if (!error) return null
  const message =
    error instanceof ApiError && error.status === 409
      ? t('shipments.action.versionConflict')
      : getApiErrorMessage(t, error)
  return (
    <p role="alert" className="text-sm text-[var(--color-danger)]">
      {message}
    </p>
  )
}

export function DetailCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-lg border border-[var(--color-border)] p-4">
      <p className="mb-2 text-xs font-medium tracking-wide text-[var(--color-text-muted)] uppercase">
        {title}
      </p>
      {children}
    </div>
  )
}

export function AddressLines({ address }: { address: Address }) {
  return (
    <div className="text-sm">
      <p>{address.street}</p>
      <p>
        {address.city}, {address.state} {address.postalCode}
      </p>
      <p>{address.country}</p>
    </div>
  )
}

export function AssignedVehicleLine({ vehicleId }: { vehicleId: string }) {
  const { t } = useTranslation()
  const vehicleQuery = useVehicle(vehicleId)
  if (vehicleQuery.isLoading) return null
  if (vehicleQuery.isError || !vehicleQuery.data) {
    return (
      <p className="text-sm text-[var(--color-text-muted)]">
        {t('shipments.action.vehicle')}: {vehicleId}
      </p>
    )
  }
  return (
    <p className="text-sm text-[var(--color-text-muted)]">
      {t('shipments.vehicleLine', {
        plate: vehicleQuery.data.plateNumber,
        type: t(`vehicleType.${vehicleQuery.data.type}`),
      })}
    </p>
  )
}

export function DetailSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <div className="h-8 w-48 animate-pulse rounded-md bg-[var(--color-bg-subtle)]" />
      <div className="h-32 animate-pulse rounded-md bg-[var(--color-bg-subtle)]" />
    </div>
  )
}
