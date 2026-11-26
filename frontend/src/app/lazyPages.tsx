import { lazy } from 'react'

// Lazy too: AppShell pulls in motion, lucide icons, the dropdown menu, and
// the canvas-based avatar — none of which the (unauthenticated) /login entry
// point needs, but an eager import here would still land in its chunk.
export const AppShell = lazy(() => import('./AppShell').then((m) => ({ default: m.AppShell })))

export const PlaceholderPage = lazy(() =>
  import('../components/PlaceholderPage').then((m) => ({ default: m.PlaceholderPage })),
)
export const DashboardPage = lazy(() =>
  import('../features/dashboard/DashboardPage').then((m) => ({ default: m.DashboardPage })),
)
export const DispatchBoardPage = lazy(() =>
  import('../features/dispatch/DispatchBoardPage').then((m) => ({
    default: m.DispatchBoardPage,
  })),
)
export const CreateShipmentPage = lazy(() =>
  import('../features/shipments/CreateShipmentPage').then((m) => ({
    default: m.CreateShipmentPage,
  })),
)
export const ShipmentDetailPage = lazy(() =>
  import('../features/shipments/ShipmentDetailPage').then((m) => ({
    default: m.ShipmentDetailPage,
  })),
)
export const ShipmentsListPage = lazy(() =>
  import('../features/shipments/ShipmentsListPage').then((m) => ({
    default: m.ShipmentsListPage,
  })),
)
export const RegisterVehiclePage = lazy(() =>
  import('../features/vehicles/RegisterVehiclePage').then((m) => ({
    default: m.RegisterVehiclePage,
  })),
)
export const VehiclesListPage = lazy(() =>
  import('../features/vehicles/VehiclesListPage').then((m) => ({ default: m.VehiclesListPage })),
)
