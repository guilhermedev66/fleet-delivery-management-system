import { Loader2 } from 'lucide-react'
import { type FormEvent, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { ApiError } from '../../lib/api/client'
import { Button } from '../../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card'
import { Input } from '../../components/ui/input'
import { Label } from '../../components/ui/label'
import { Separator } from '../../components/ui/separator'
import { useCreateShipment } from './hooks'

interface AddressFormValues {
  street: string
  city: string
  state: string
  postalCode: string
  country: string
}

const EMPTY_ADDRESS: AddressFormValues = {
  street: '',
  city: '',
  state: '',
  postalCode: '',
  country: '',
}

const ADDRESS_FIELDS: Array<{ key: keyof AddressFormValues; labelKey: string }> = [
  { key: 'street', labelKey: 'shipments.new.street' },
  { key: 'city', labelKey: 'shipments.new.city' },
  { key: 'state', labelKey: 'shipments.new.state' },
  { key: 'postalCode', labelKey: 'shipments.new.postalCode' },
  { key: 'country', labelKey: 'shipments.new.country' },
]

function validateAddress(
  address: AddressFormValues,
): Partial<Record<keyof AddressFormValues, boolean>> {
  const errors: Partial<Record<keyof AddressFormValues, boolean>> = {}
  for (const field of ADDRESS_FIELDS) {
    if (!address[field.key].trim()) errors[field.key] = true
  }
  return errors
}

function AddressFieldset({
  legend,
  idPrefix,
  value,
  onChange,
  errors,
}: {
  legend: string
  idPrefix: string
  value: AddressFormValues
  onChange: (value: AddressFormValues) => void
  errors: Partial<Record<keyof AddressFormValues, boolean>>
}) {
  const { t } = useTranslation()

  function setField(field: keyof AddressFormValues, fieldValue: string) {
    onChange({ ...value, [field]: fieldValue })
  }

  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="text-sm font-medium">{legend}</legend>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {ADDRESS_FIELDS.map(({ key, labelKey }) => {
          const id = `${idPrefix}-${key}`
          return (
            <div key={key} className="flex flex-col gap-1.5">
              <Label htmlFor={id}>{t(labelKey)}</Label>
              <Input
                id={id}
                value={value[key]}
                onChange={(event) => setField(key, event.target.value)}
                aria-invalid={Boolean(errors[key])}
                aria-describedby={errors[key] ? `${id}-error` : undefined}
              />
              {errors[key] && (
                <p id={`${id}-error`} className="text-xs text-[var(--color-danger)]">
                  {t('common.required')}
                </p>
              )}
            </div>
          )
        })}
      </div>
    </fieldset>
  )
}

export function CreateShipmentPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const createShipment = useCreateShipment()

  const [recipientName, setRecipientName] = useState('')
  const [recipientPhone, setRecipientPhone] = useState('')
  const [origin, setOrigin] = useState<AddressFormValues>(EMPTY_ADDRESS)
  const [destination, setDestination] = useState<AddressFormValues>(EMPTY_ADDRESS)
  const [touched, setTouched] = useState(false)

  const originErrors = validateAddress(origin)
  const destinationErrors = validateAddress(destination)
  const recipientNameError = !recipientName.trim()
  const recipientPhoneError = !recipientPhone.trim()

  const hasErrors =
    recipientNameError ||
    recipientPhoneError ||
    Object.keys(originErrors).length > 0 ||
    Object.keys(destinationErrors).length > 0

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setTouched(true)
    if (hasErrors) return
    createShipment.mutate(
      { recipientName, recipientPhone, origin, destination },
      { onSuccess: (shipment) => navigate(`/shipments/${shipment.id}`) },
    )
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <h1 className="text-xl font-medium">{t('shipments.newShipment')}</h1>

      <Card>
        <CardHeader>
          <CardTitle>{t('shipments.new.shipmentDetails')}</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="flex flex-col gap-6" onSubmit={handleSubmit} noValidate>
            <fieldset className="flex flex-col gap-4">
              <legend className="text-sm font-medium">{t('shipments.new.recipientLegend')}</legend>
              <div className="flex flex-col gap-4 sm:flex-row">
                <div className="flex flex-1 flex-col gap-1.5">
                  <Label htmlFor="recipientName">{t('shipments.new.recipientName')}</Label>
                  <Input
                    id="recipientName"
                    value={recipientName}
                    onChange={(event) => setRecipientName(event.target.value)}
                    aria-invalid={touched && recipientNameError}
                    aria-describedby={
                      touched && recipientNameError ? 'recipientName-error' : undefined
                    }
                  />
                  {touched && recipientNameError && (
                    <p id="recipientName-error" className="text-xs text-[var(--color-danger)]">
                      {t('common.required')}
                    </p>
                  )}
                </div>
                <div className="flex flex-1 flex-col gap-1.5">
                  <Label htmlFor="recipientPhone">{t('shipments.new.recipientPhone')}</Label>
                  <Input
                    id="recipientPhone"
                    value={recipientPhone}
                    onChange={(event) => setRecipientPhone(event.target.value)}
                    aria-invalid={touched && recipientPhoneError}
                    aria-describedby={
                      touched && recipientPhoneError ? 'recipientPhone-error' : undefined
                    }
                  />
                  {touched && recipientPhoneError && (
                    <p id="recipientPhone-error" className="text-xs text-[var(--color-danger)]">
                      {t('common.required')}
                    </p>
                  )}
                </div>
              </div>
            </fieldset>

            <Separator />

            <AddressFieldset
              legend={t('shipments.new.originLegend')}
              idPrefix="origin"
              value={origin}
              onChange={setOrigin}
              errors={touched ? originErrors : {}}
            />

            <Separator />

            <AddressFieldset
              legend={t('shipments.new.destinationLegend')}
              idPrefix="destination"
              value={destination}
              onChange={setDestination}
              errors={touched ? destinationErrors : {}}
            />

            {createShipment.isError && (
              <p role="alert" className="text-sm text-[var(--color-danger)]">
                {createShipment.error instanceof ApiError
                  ? t('shipments.new.couldntCreate')
                  : t('common.somethingWentWrong')}
              </p>
            )}

            <div className="flex gap-3">
              <Button type="submit" disabled={createShipment.isPending}>
                {createShipment.isPending && <Loader2 aria-hidden className="size-4 animate-spin" />}
                {createShipment.isPending ? t('shipments.new.creating') : t('shipments.new.create')}
              </Button>
              <Button type="button" variant="outline" asChild>
                <Link to="/shipments">{t('common.cancel')}</Link>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
