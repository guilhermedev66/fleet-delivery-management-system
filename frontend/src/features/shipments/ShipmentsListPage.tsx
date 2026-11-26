import { PackageSearch } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../auth/authStore'
import { formatDateTime } from '../../lib/intl'
import type { ShipmentStatus } from '../../lib/api/shipments'
import { Skeleton } from '../../components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../components/ui/table'
import { useShipments } from './hooks'
import { ShipmentStatusBadge } from './StatusBadge'

const STATUS_OPTIONS: ShipmentStatus[] = [
  'Draft',
  'ReadyForDispatch',
  'Assigned',
  'PickedUp',
  'InTransit',
  'OutForDelivery',
  'Delivered',
  'DeliveryFailed',
  'Rescheduled',
  'Returned',
  'Cancelled',
]

const PAGE_SIZE = 20

function SkeletonRows() {
  return (
    <div className="flex flex-col gap-2">
      {Array.from({ length: 5 }).map((_, index) => (
        <Skeleton key={index} className="h-14 w-full rounded-md" />
      ))}
    </div>
  )
}

export function ShipmentsListPage() {
  const { t, i18n } = useTranslation()
  const [status, setStatus] = useState<ShipmentStatus | ''>('')
  const [page, setPage] = useState(1)
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const canCreate = user?.role === 'Dispatcher' || user?.role === 'Admin'

  const { data, isLoading, isError } = useShipments({
    status: status || undefined,
    page,
    pageSize: PAGE_SIZE,
  })

  const totalPages = data ? Math.max(1, Math.ceil(data.totalCount / data.pageSize)) : 1

  function handleStatusChange(value: string) {
    setStatus(value as ShipmentStatus | '')
    setPage(1)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-medium">{t('shipments.title')}</h1>
        {canCreate && (
          <Link
            to="/shipments/new"
            className="rounded-md bg-[var(--color-accent)] px-4 py-2 text-sm font-medium text-[var(--color-accent-text)]"
          >
            {t('shipments.newShipment')}
          </Link>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="status-filter" className="text-sm font-medium">
          {t('common.status')}
        </label>
        <select
          id="status-filter"
          value={status}
          onChange={(event) => handleStatusChange(event.target.value)}
          className="h-8 rounded-lg border border-[var(--color-border)] bg-transparent px-2.5 text-sm outline-none focus-visible:border-[var(--color-text)] focus-visible:ring-3 focus-visible:ring-[var(--color-text)]/20"
        >
          <option value="">{t('common.allStatuses')}</option>
          {STATUS_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {t(`shipmentStatus.${option}`)}
            </option>
          ))}
        </select>
      </div>

      {isLoading && <SkeletonRows />}

      {isError && !isLoading && (
        <p role="alert" className="text-sm text-[var(--color-danger)]">
          {t('shipments.couldntLoad')}
        </p>
      )}

      {!isLoading && !isError && data && data.items.length === 0 && (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-[var(--color-border)] p-10 text-center">
          <PackageSearch aria-hidden className="size-8 text-[var(--color-text-muted)]" />
          <p className="text-sm text-[var(--color-text-muted)]">{t('shipments.noShipmentsFound')}</p>
        </div>
      )}

      {!isLoading && !isError && data && data.items.length > 0 && (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-x-auto rounded-lg border border-[var(--color-border)] md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('shipments.trackingNumber')}</TableHead>
                  <TableHead>{t('shipments.recipient')}</TableHead>
                  <TableHead>{t('common.status')}</TableHead>
                  <TableHead>{t('shipments.created')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.items.map((shipment) => (
                  <TableRow
                    key={shipment.id}
                    className="cursor-pointer"
                    onClick={() => navigate(`/shipments/${shipment.id}`)}
                  >
                    <TableCell>
                      <Link
                        to={`/shipments/${shipment.id}`}
                        onClick={(event) => event.stopPropagation()}
                        className="font-medium text-[var(--color-text)] underline"
                      >
                        {shipment.trackingNumber}
                      </Link>
                    </TableCell>
                    <TableCell>{shipment.recipientName}</TableCell>
                    <TableCell>
                      <ShipmentStatusBadge status={shipment.status} />
                    </TableCell>
                    <TableCell className="text-[var(--color-text-muted)]">
                      {formatDateTime(shipment.createdAt, i18n.language)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Mobile cards */}
          <div className="flex flex-col gap-3 md:hidden">
            {data.items.map((shipment) => (
              <Link
                key={shipment.id}
                to={`/shipments/${shipment.id}`}
                className="flex flex-col gap-2 rounded-lg border border-[var(--color-border)] p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-[var(--color-text)]">
                    {shipment.trackingNumber}
                  </span>
                  <ShipmentStatusBadge status={shipment.status} />
                </div>
                <p className="text-sm">{shipment.recipientName}</p>
                <p className="text-xs text-[var(--color-text-muted)]">
                  {formatDateTime(shipment.createdAt, i18n.language)}
                </p>
              </Link>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-[var(--color-text-muted)]">
              {t('shipments.pageInfo', { page: data.page, totalPages, total: data.totalCount })}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page <= 1}
                className="rounded-md border border-[var(--color-border)] px-3 py-1.5 text-sm disabled:opacity-50"
              >
                {t('common.previous')}
              </button>
              <button
                type="button"
                onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                disabled={page >= totalPages}
                className="rounded-md border border-[var(--color-border)] px-3 py-1.5 text-sm disabled:opacity-50"
              >
                {t('common.next')}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
