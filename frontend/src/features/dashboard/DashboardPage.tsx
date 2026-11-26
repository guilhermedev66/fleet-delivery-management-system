import { Ban, CheckCircle2, Clock, ShieldAlert, Truck, Wrench, type LucideIcon } from 'lucide-react'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Chart } from '../../components/chart'
import { AnimatedStatusIcon, type StatusIconKind } from '../../components/dashboard/AnimatedStatusIcon'
import { Card, CardContent } from '../../components/ui/card'
import { Skeleton } from '../../components/ui/skeleton'
import { describeEvent } from '../dispatch/eventDescriptions'
import { useDispatchEvents } from '../dispatch/useDispatchEvents'
import { useCountUp } from '../../lib/useCountUp'
import { TONE_TEXT_CLASS, type Tone } from '../../lib/toneClasses'
import { cx } from '../../lib/utils'
import { useTheme } from '../../app/useTheme'
import { useAuthStore } from '../auth/authStore'
import { useLogout } from '../auth/hooks'
import { useShipmentStatusCounts, useVehicleStatusCounts } from './hooks'

function KpiCard({
  icon: Icon,
  kind,
  tone,
  label,
  value,
  isLoading,
}: {
  icon: LucideIcon
  kind: StatusIconKind
  tone: Tone
  label: string
  value: number
  isLoading: boolean
}) {
  const count = useCountUp(value)

  return (
    <Card>
      <CardContent className="flex items-center gap-3">
        <AnimatedStatusIcon icon={Icon} kind={kind} tone={tone} value={value} isLoading={isLoading} />
        <div className="flex flex-col">
          <span className="text-xs text-[var(--color-text-muted)]">{label}</span>
          {isLoading ? (
            <Skeleton className="h-6 w-10" />
          ) : (
            <span className="text-xl font-medium">{count}</span>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

function RecentActivity() {
  const { t } = useTranslation()
  const { events, status } = useDispatchEvents()
  const recent = events.slice(0, 5)

  return (
    <Card>
      <CardContent className="flex flex-col gap-3">
        <p className="text-sm font-medium">{t('dashboard.recentActivity')}</p>
        {recent.length === 0 ? (
          status === 'connected' ? (
            <p className="text-sm text-[var(--color-text-muted)]">{t('dashboard.noActivityYet')}</p>
          ) : (
            <div className="flex flex-col gap-2">
              {Array.from({ length: 3 }).map((_, index) => (
                <Skeleton key={index} className="h-9 w-full rounded-md" />
              ))}
            </div>
          )
        ) : (
          <ul className="flex flex-col gap-2">
            {recent.map((event) => {
              const { label, subject, icon: EventIcon, tone } = describeEvent(event, t)
              return (
                <li key={event.receivedId} className="flex items-center gap-2 text-sm">
                  <EventIcon aria-hidden className={cx('size-4 shrink-0', TONE_TEXT_CLASS[tone])} />
                  <span className="min-w-0 flex-1 truncate">{label}</span>
                  <span className="shrink-0 text-xs text-[var(--color-text-muted)]">{subject}</span>
                </li>
              )
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}

/** Chart.tsx takes a literal hex color, not a CSS var — read the resolved
 * value of an existing token (never the lime accent, reserved for the
 * primary button) so it still follows the active theme. */
function useChartColor(): string {
  const { theme } = useTheme()
  return useMemo(
    () => getComputedStyle(document.documentElement).getPropertyValue('--badge-neutral-text').trim(),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- re-read the token whenever the theme flips
    [theme],
  )
}

export function DashboardPage() {
  const { t } = useTranslation()
  const user = useAuthStore((state) => state.user)
  const logout = useLogout()
  const shipmentCounts = useShipmentStatusCounts()
  const vehicleCounts = useVehicleStatusCounts()
  const chartColor = useChartColor()

  const chartData = [
    shipmentCounts.byBucket.neutral,
    shipmentCounts.byBucket.warning,
    shipmentCounts.byBucket.danger,
    shipmentCounts.byBucket.success,
  ]
  const hasRealChartData = !shipmentCounts.isLoading && !shipmentCounts.isError && shipmentCounts.total > 0

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-medium">{t('dashboard.title')}</h1>

      {user && (
        <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-subtle)] p-4">
          <p className="text-sm text-[var(--color-text-muted)]">{t('auth.signedInAs')}</p>
          <p className="text-lg font-medium">{user.fullName}</p>
          <p className="text-sm text-[var(--color-text-muted)]">
            {user.email} · {t(`role.${user.role}`)}
          </p>
        </div>
      )}

      <div className="flex flex-col gap-3">
        <h2 className="text-sm font-medium text-[var(--color-text-muted)]">
          {t('dashboard.shipmentsByStatus')}
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <KpiCard
            icon={Truck}
            kind="truck"
            tone="neutral"
            label={t('dashboard.inProgress')}
            value={shipmentCounts.byBucket.neutral}
            isLoading={shipmentCounts.isLoading}
          />
          <KpiCard
            icon={Clock}
            kind="clock"
            tone="warning"
            label={t('shipmentStatus.Rescheduled')}
            value={shipmentCounts.byBucket.warning}
            isLoading={shipmentCounts.isLoading}
          />
          <KpiCard
            icon={Ban}
            kind="shake"
            tone="danger"
            label={t('dashboard.failedCancelled')}
            value={shipmentCounts.byBucket.danger}
            isLoading={shipmentCounts.isLoading}
          />
          <KpiCard
            icon={CheckCircle2}
            kind="check"
            tone="success"
            label={t('shipmentStatus.Delivered')}
            value={shipmentCounts.byBucket.success}
            isLoading={shipmentCounts.isLoading}
          />
        </div>
        {shipmentCounts.isError && (
          <p role="alert" className="text-sm text-[var(--color-danger)]">
            {t('dashboard.couldntLoadShipmentCounts')}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-3">
        <h2 className="text-sm font-medium text-[var(--color-text-muted)]">
          {t('dashboard.vehiclesByStatus')}
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <KpiCard
            icon={CheckCircle2}
            kind="check"
            tone="success"
            label={t('vehicleStatus.Active')}
            value={vehicleCounts.byStatus.Active}
            isLoading={vehicleCounts.isLoading}
          />
          <KpiCard
            icon={Wrench}
            kind="wrench"
            tone="warning"
            label={t('vehicleStatus.Maintenance')}
            value={vehicleCounts.byStatus.Maintenance}
            isLoading={vehicleCounts.isLoading}
          />
          <KpiCard
            icon={ShieldAlert}
            kind="pulse"
            tone="danger"
            label={t('vehicleStatus.Retired')}
            value={vehicleCounts.byStatus.Retired}
            isLoading={vehicleCounts.isLoading}
          />
        </div>
        {vehicleCounts.isError && (
          <p role="alert" className="text-sm text-[var(--color-danger)]">
            {t('dashboard.couldntLoadVehicleCounts')}
          </p>
        )}
        <p className="text-xs text-[var(--color-text-muted)]">
          {t('dashboard.vehicleCountsNote', {
            inUse: 'inUse',
            endpoint: 'GET /api/vehicles',
            assignedVehicleId: 'assignedVehicleId',
          })}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardContent className="flex flex-col gap-3">
            <p className="text-sm font-medium">{t('dashboard.shipmentsByStatus')}</p>
            {hasRealChartData ? (
              <Chart
                data={chartData}
                labels={[
                  t('dashboard.inProgress'),
                  t('shipmentStatus.Rescheduled'),
                  t('dashboard.failedCancelled'),
                  t('shipmentStatus.Delivered'),
                ]}
                name={t('nav.shipments')}
                color={chartColor}
                showXAxis
              />
            ) : (
              <p className="text-sm text-[var(--color-text-muted)]">
                {shipmentCounts.isLoading ? t('common.loading') : t('dashboard.noShipmentDataYet')}
              </p>
            )}
          </CardContent>
        </Card>

        <RecentActivity />
      </div>

      <button
        type="button"
        onClick={() => logout.mutate()}
        disabled={logout.isPending}
        className="w-fit rounded-md border border-[var(--color-border)] px-4 py-2 text-sm font-medium hover:bg-[var(--color-bg-subtle)] disabled:opacity-50"
      >
        {logout.isPending ? t('auth.loggingOut') : t('auth.logOut')}
      </button>
    </div>
  )
}
