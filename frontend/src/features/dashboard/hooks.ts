import { useQueries, useQuery } from '@tanstack/react-query'
import { listShipments, type ShipmentStatus } from '../../lib/api/shipments'
import { listVehicles, type VehicleStatus } from '../../lib/api/vehicles'

const ALL_SHIPMENT_STATUSES: ShipmentStatus[] = [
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

const ALL_VEHICLE_STATUSES: VehicleStatus[] = ['Active', 'Maintenance', 'Retired']

/** Same success/danger/warning/neutral grouping as StatusBadge — see features/shipments/StatusBadge.tsx. */
const STATUS_BUCKET: Record<ShipmentStatus, 'success' | 'danger' | 'warning' | 'neutral'> = {
  Draft: 'neutral',
  ReadyForDispatch: 'neutral',
  Assigned: 'neutral',
  PickedUp: 'neutral',
  InTransit: 'neutral',
  OutForDelivery: 'neutral',
  Delivered: 'success',
  DeliveryFailed: 'danger',
  Rescheduled: 'warning',
  Returned: 'danger',
  Cancelled: 'danger',
}

export interface ShipmentStatusCounts {
  isLoading: boolean
  isError: boolean
  total: number
  byStatus: Record<ShipmentStatus, number>
  byBucket: Record<'success' | 'danger' | 'warning' | 'neutral', number>
}

/**
 * `listShipments` only takes one status at a time and is paginated — there's
 * no "counts grouped by status" endpoint. Each call below asks for `pageSize:
 * 1` purely to read `totalCount`, which the backend computes from the full
 * filtered match regardless of page size — so every number here is an exact
 * server-side count, not a client-side estimate from a partial page.
 */
export function useShipmentStatusCounts(): ShipmentStatusCounts {
  const results = useQueries({
    queries: ALL_SHIPMENT_STATUSES.map((status) => ({
      queryKey: ['dashboard', 'shipment-status-count', status] as const,
      queryFn: () => listShipments({ status, page: 1, pageSize: 1 }),
    })),
  })

  const isLoading = results.some((result) => result.isLoading)
  const isError = results.some((result) => result.isError)

  const byStatus = {} as Record<ShipmentStatus, number>
  const byBucket = { success: 0, danger: 0, warning: 0, neutral: 0 }
  let total = 0

  results.forEach((result, index) => {
    const status = ALL_SHIPMENT_STATUSES[index]
    const count = result.data?.totalCount ?? 0
    byStatus[status] = count
    byBucket[STATUS_BUCKET[status]] += count
    total += count
  })

  return { isLoading, isError, total, byStatus, byBucket }
}

export interface VehicleStatusCounts {
  isLoading: boolean
  isError: boolean
  total: number
  byStatus: Record<VehicleStatus, number>
}

/**
 * `listVehicles` has no pagination at all (`VehicleListResponse` is just
 * `{ items }`) — one unfiltered call already returns the complete fleet, so
 * counting by status client-side here is exact, not a sample.
 *
 * There's no "available vs. in use" signal in this response (no field links
 * a vehicle to a shipment it's currently on), so that specific KPI isn't
 * shown — see the Dashboard report for what the backend would need to add.
 */
export function useVehicleStatusCounts(): VehicleStatusCounts {
  const query = useQuery({
    queryKey: ['dashboard', 'vehicles'] as const,
    queryFn: () => listVehicles({}),
  })

  const byStatus = { Active: 0, Maintenance: 0, Retired: 0 } as Record<VehicleStatus, number>
  for (const vehicle of query.data?.items ?? []) {
    byStatus[vehicle.status] += 1
  }

  return {
    isLoading: query.isLoading,
    isError: query.isError,
    total: query.data?.items.length ?? 0,
    byStatus,
  }
}

export { ALL_SHIPMENT_STATUSES, ALL_VEHICLE_STATUSES }
