import { Suspense } from 'react'
import { createBrowserRouter } from 'react-router-dom'
import { LoginPage } from '../features/auth/LoginPage'
import { ShellLoadingFallback } from './ShellLoadingFallback'
import {
  AppShell,
  CreateShipmentPage,
  DashboardPage,
  DispatchBoardPage,
  PlaceholderPage,
  RegisterVehiclePage,
  ShipmentDetailPage,
  ShipmentsListPage,
  VehiclesListPage,
} from './lazyPages'
import { ProtectedRoute } from './ProtectedRoute'

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: (
          <Suspense fallback={<ShellLoadingFallback />}>
            <AppShell />
          </Suspense>
        ),
        children: [
          { index: true, element: <DashboardPage /> },
          { path: 'shipments', element: <ShipmentsListPage /> },
          { path: 'shipments/new', element: <CreateShipmentPage /> },
          { path: 'shipments/:id', element: <ShipmentDetailPage /> },
          { path: 'dispatch', element: <DispatchBoardPage /> },
          { path: 'routes', element: <PlaceholderPage titleKey="nav.routes" /> },
          { path: 'drivers', element: <PlaceholderPage titleKey="nav.drivers" /> },
          { path: 'vehicles', element: <VehiclesListPage /> },
          { path: 'vehicles/new', element: <RegisterVehiclePage /> },
          { path: 'tracking', element: <PlaceholderPage titleKey="nav.tracking" /> },
          { path: 'incidents', element: <PlaceholderPage titleKey="nav.incidents" /> },
          { path: 'reports', element: <PlaceholderPage titleKey="nav.reports" /> },
          { path: 'settings', element: <PlaceholderPage titleKey="nav.settings" /> },
        ],
      },
    ],
  },
])
