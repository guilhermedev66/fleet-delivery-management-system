import { type FormEvent, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { ShipmentResponse } from '../../../lib/api/shipments'
import { useVehicles } from '../../vehicles/hooks'
import { useAssignShipment, useDrivers } from '../hooks'
import { ACTION_BUTTON_CLASS, ACTION_CARD_CLASS, ActionError, FIELD_CLASS } from './shared'

// -- Assign: driver + vehicle pickers backed by the M3 driver directory and
// the Vehicles module. Unavailable drivers and non-Active vehicles are kept
// visible but disabled so the dispatcher understands why they can't pick
// them, rather than having them silently disappear from the list. ---------

export function AssignAction({ shipment }: { shipment: ShipmentResponse }) {
  const { t } = useTranslation()
  const [driverId, setDriverId] = useState('')
  const [vehicleId, setVehicleId] = useState('')
  const mutation = useAssignShipment(shipment.id)
  const driversQuery = useDrivers()
  const vehiclesQuery = useVehicles({ status: 'Active' })

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!driverId || !vehicleId) return
    mutation.mutate({ driverId, vehicleId, expectedVersion: shipment.version })
  }

  return (
    <form onSubmit={handleSubmit} className={ACTION_CARD_CLASS}>
      <div className="flex flex-col gap-1">
        <label htmlFor="assign-driver" className="text-sm font-medium">
          {t('shipments.action.driver')}
        </label>
        <select
          id="assign-driver"
          value={driverId}
          onChange={(event) => setDriverId(event.target.value)}
          disabled={driversQuery.isLoading}
          className={FIELD_CLASS}
        >
          <option value="">{t('shipments.action.selectDriver')}</option>
          {driversQuery.data?.map((driver) => (
            <option key={driver.id} value={driver.id} disabled={!driver.isAvailable}>
              {driver.fullName} ({driver.email})
              {!driver.isAvailable ? t('shipments.action.onDelivery') : ''}
            </option>
          ))}
        </select>
        {driversQuery.isError && (
          <p className="text-xs text-[var(--color-danger)]">{t('shipments.action.couldntLoadDrivers')}</p>
        )}
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="assign-vehicle" className="text-sm font-medium">
          {t('shipments.action.vehicle')}
        </label>
        <select
          id="assign-vehicle"
          value={vehicleId}
          onChange={(event) => setVehicleId(event.target.value)}
          disabled={vehiclesQuery.isLoading}
          className={FIELD_CLASS}
        >
          <option value="">{t('shipments.action.selectVehicle')}</option>
          {vehiclesQuery.data?.items.map((vehicle) => (
            <option key={vehicle.id} value={vehicle.id}>
              {vehicle.plateNumber} ({t(`vehicleType.${vehicle.type}`)})
            </option>
          ))}
        </select>
        {vehiclesQuery.isError && (
          <p className="text-xs text-[var(--color-danger)]">{t('shipments.action.couldntLoadVehicles')}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={mutation.isPending || !driverId || !vehicleId}
        className={`w-fit ${ACTION_BUTTON_CLASS}`}
      >
        {mutation.isPending ? t('shipments.action.assigning') : t('shipments.action.assign')}
      </button>
      <ActionError error={mutation.error} />
    </form>
  )
}
