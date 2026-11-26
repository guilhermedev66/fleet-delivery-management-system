import { Loader2 } from 'lucide-react'
import { type FormEvent, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { ApiError } from '../../lib/api/client'
import { Button } from '../../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card'
import { Input } from '../../components/ui/input'
import { Label } from '../../components/ui/label'
import type { VehicleType } from '../../lib/api/vehicles'
import { useRegisterVehicle } from './hooks'

const VEHICLE_TYPES: VehicleType[] = ['Van', 'Truck', 'Motorcycle', 'Car']

export function RegisterVehiclePage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const registerVehicle = useRegisterVehicle()

  const [plateNumber, setPlateNumber] = useState('')
  const [type, setType] = useState<VehicleType>('Van')
  const [capacityKg, setCapacityKg] = useState('')
  const [touched, setTouched] = useState(false)

  const plateNumberError = !plateNumber.trim()
  const capacityValue = Number(capacityKg)
  const capacityError = !(capacityKg.trim() && capacityValue > 0)

  const hasErrors = plateNumberError || capacityError

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setTouched(true)
    if (hasErrors) return
    registerVehicle.mutate(
      { plateNumber: plateNumber.trim(), type, capacityKg: capacityValue },
      { onSuccess: () => navigate('/vehicles') },
    )
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <h1 className="text-xl font-medium">{t('vehicles.registerVehicle')}</h1>

      <Card>
        <CardHeader>
          <CardTitle>{t('vehicles.new.vehicleDetails')}</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="plateNumber">{t('vehicles.new.plateNumberLabel')}</Label>
              <Input
                id="plateNumber"
                className="font-mono"
                value={plateNumber}
                onChange={(event) => setPlateNumber(event.target.value)}
                aria-invalid={touched && plateNumberError}
                aria-describedby={touched && plateNumberError ? 'plateNumber-error' : undefined}
              />
              {touched && plateNumberError && (
                <p id="plateNumber-error" className="text-xs text-[var(--color-danger)]">
                  {t('common.required')}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="type">{t('vehicles.new.typeLabel')}</Label>
              <select
                id="type"
                value={type}
                onChange={(event) => setType(event.target.value as VehicleType)}
                className="h-8 rounded-lg border border-[var(--color-border)] bg-transparent px-2.5 text-sm outline-none focus-visible:border-[var(--color-text)] focus-visible:ring-3 focus-visible:ring-[var(--color-text)]/20"
              >
                {VEHICLE_TYPES.map((option) => (
                  <option key={option} value={option}>
                    {t(`vehicleType.${option}`)}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="capacityKg">{t('vehicles.new.capacityLabel')}</Label>
              <Input
                id="capacityKg"
                type="number"
                min="0"
                value={capacityKg}
                onChange={(event) => setCapacityKg(event.target.value)}
                aria-invalid={touched && capacityError}
                aria-describedby={touched && capacityError ? 'capacityKg-error' : undefined}
              />
              {touched && capacityError && (
                <p id="capacityKg-error" className="text-xs text-[var(--color-danger)]">
                  {t('vehicles.new.capacityError')}
                </p>
              )}
            </div>

            {registerVehicle.isError && (
              <p role="alert" className="text-sm text-[var(--color-danger)]">
                {registerVehicle.error instanceof ApiError
                  ? t('vehicles.new.couldntRegister')
                  : t('common.somethingWentWrong')}
              </p>
            )}

            <div className="flex gap-3">
              <Button type="submit" disabled={registerVehicle.isPending}>
                {registerVehicle.isPending && (
                  <Loader2 aria-hidden className="size-4 animate-spin" />
                )}
                {registerVehicle.isPending ? t('vehicles.new.registering') : t('vehicles.new.register')}
              </Button>
              <Button type="button" variant="outline" asChild>
                <Link to="/vehicles">{t('common.cancel')}</Link>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
