import { Truck } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { useAuthStore } from '../auth/authStore'
import type { VehicleStatus } from '../../lib/api/vehicles'
import { Skeleton } from '../../components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../components/ui/table'
import { useVehicles } from './hooks'
import { VehicleStatusBadge } from './StatusBadge'

const STATUS_OPTIONS: VehicleStatus[] = ['Active', 'Maintenance', 'Retired']

function SkeletonRows() {
  return (
    <div className="flex flex-col gap-2">
      {Array.from({ length: 5 }).map((_, index) => (
        <Skeleton key={index} className="h-14 w-full rounded-md" />
      ))}
    </div>
  )
}

export function VehiclesListPage() {
  const { t } = useTranslation()
  const [status, setStatus] = useState<VehicleStatus | ''>('')
  const user = useAuthStore((state) => state.user)
  const canRegister = user?.role === 'Dispatcher' || user?.role === 'Admin'

  const { data, isLoading, isError } = useVehicles({ status: status || undefined })

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-medium">{t('vehicles.title')}</h1>
        {canRegister && (
          <Link
            to="/vehicles/new"
            className="rounded-md bg-[var(--color-accent)] px-4 py-2 text-sm font-medium text-[var(--color-accent-text)]"
          >
            {t('vehicles.registerVehicle')}
          </Link>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="vehicle-status-filter" className="text-sm font-medium">
          {t('common.status')}
        </label>
        <select
          id="vehicle-status-filter"
          value={status}
          onChange={(event) => setStatus(event.target.value as VehicleStatus | '')}
          className="h-8 rounded-lg border border-[var(--color-border)] bg-transparent px-2.5 text-sm outline-none focus-visible:border-[var(--color-text)] focus-visible:ring-3 focus-visible:ring-[var(--color-text)]/20"
        >
          <option value="">{t('common.allStatuses')}</option>
          {STATUS_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {t(`vehicleStatus.${option}`)}
            </option>
          ))}
        </select>
      </div>

      {isLoading && <SkeletonRows />}

      {isError && !isLoading && (
        <p role="alert" className="text-sm text-[var(--color-danger)]">
          {t('vehicles.couldntLoad')}
        </p>
      )}

      {!isLoading && !isError && data && data.items.length === 0 && (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-[var(--color-border)] p-10 text-center">
          <Truck aria-hidden className="size-8 text-[var(--color-text-muted)]" />
          <p className="text-sm text-[var(--color-text-muted)]">{t('vehicles.noVehiclesFound')}</p>
        </div>
      )}

      {!isLoading && !isError && data && data.items.length > 0 && (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-x-auto rounded-lg border border-[var(--color-border)] md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('vehicles.plateNumber')}</TableHead>
                  <TableHead>{t('vehicles.type')}</TableHead>
                  <TableHead>{t('vehicles.capacity')}</TableHead>
                  <TableHead>{t('common.status')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.items.map((vehicle) => (
                  <TableRow key={vehicle.id}>
                    <TableCell className="font-mono font-medium">{vehicle.plateNumber}</TableCell>
                    <TableCell>{t(`vehicleType.${vehicle.type}`)}</TableCell>
                    <TableCell>{vehicle.capacityKg}</TableCell>
                    <TableCell>
                      <VehicleStatusBadge status={vehicle.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Mobile cards */}
          <div className="flex flex-col gap-3 md:hidden">
            {data.items.map((vehicle) => (
              <div
                key={vehicle.id}
                className="flex flex-col gap-2 rounded-lg border border-[var(--color-border)] p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-medium">{vehicle.plateNumber}</span>
                  <VehicleStatusBadge status={vehicle.status} />
                </div>
                <p className="text-sm">{t(`vehicleType.${vehicle.type}`)}</p>
                <p className="text-xs text-[var(--color-text-muted)]">
                  {t('common.capacityKg', { value: vehicle.capacityKg })}
                </p>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
