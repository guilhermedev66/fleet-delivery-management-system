import { Suspense, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  AlertTriangle,
  BarChart3,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Moon,
  Package,
  Radio,
  Route as RouteIcon,
  Settings as SettingsIcon,
  Sun,
  Truck,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { SUPPORTED_LANGUAGES, type SupportedLanguage } from '../i18n/config'
import { PigeonMark } from '../components/brand/PigeonMark'
import { Badge } from '../components/ui/badge'
import { Skeleton } from '../components/ui/skeleton'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../components/ui/dropdown-menu'
import FallbackAvatar from '../components/fallback-avatar'
import { useAuthStore } from '../features/auth/authStore'
import { useLogout } from '../features/auth/hooks'
import { cx } from '../lib/utils'
import { usePrefersReducedMotion } from '../lib/usePrefersReducedMotion'
import { useTheme } from './useTheme'

interface NavItem {
  to: string
  labelKey: string
  icon: LucideIcon
  comingSoon?: boolean
}

const NAV_ITEMS: NavItem[] = [
  { to: '/', labelKey: 'nav.dashboard', icon: LayoutDashboard },
  { to: '/shipments', labelKey: 'nav.shipments', icon: Package },
  { to: '/dispatch', labelKey: 'nav.dispatchBoard', icon: Radio },
  { to: '/routes', labelKey: 'nav.routes', icon: RouteIcon, comingSoon: true },
  { to: '/drivers', labelKey: 'nav.drivers', icon: Users, comingSoon: true },
  { to: '/vehicles', labelKey: 'nav.vehicles', icon: Truck },
  { to: '/tracking', labelKey: 'nav.tracking', icon: MapPin, comingSoon: true },
  { to: '/incidents', labelKey: 'nav.incidents', icon: AlertTriangle, comingSoon: true },
  { to: '/reports', labelKey: 'nav.reports', icon: BarChart3, comingSoon: true },
  { to: '/settings', labelKey: 'nav.settings', icon: SettingsIcon, comingSoon: true },
]

function NavLinks({
  onNavigate,
  layoutGroupId,
}: {
  onNavigate?: () => void
  layoutGroupId: string
}) {
  const { t } = useTranslation()
  const prefersReducedMotion = usePrefersReducedMotion()

  return (
    <nav className="flex flex-col gap-1 p-3">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            onClick={onNavigate}
            className={({ isActive }) =>
              cx(
                'relative flex items-center gap-2.5 rounded-md px-3 py-2 text-[13px] font-medium transition-colors',
                isActive
                  ? 'text-[var(--color-text)]'
                  : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]',
              )
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.span
                    layoutId={`${layoutGroupId}-active-indicator`}
                    className="absolute inset-0 rounded-md bg-[var(--color-border)]"
                    transition={
                      prefersReducedMotion ? { duration: 0 } : { type: 'spring', bounce: 0.15, duration: 0.3 }
                    }
                  />
                )}
                <Icon aria-hidden className="relative z-10 size-4 shrink-0" />
                <span className="relative z-10 flex-1 truncate">{t(item.labelKey)}</span>
                {item.comingSoon && (
                  <Badge variant="secondary" className="relative z-10 text-[10px]">
                    {t('common.comingSoon')}
                  </Badge>
                )}
              </>
            )}
          </NavLink>
        )
      })}
    </nav>
  )
}

function RouteLoadingFallback() {
  return (
    <div className="flex flex-col gap-3">
      <Skeleton className="h-6 w-40" />
      <Skeleton className="h-32 w-full" />
    </div>
  )
}

function UserMenu() {
  const { t } = useTranslation()
  const user = useAuthStore((state) => state.user)
  const logout = useLogout()

  if (!user) return null

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={t('nav.accountMenu', { name: user.fullName })}
        className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-text)]"
      >
        <FallbackAvatar name={user.fullName} size={32} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>
          <div className="flex flex-col gap-0.5 py-0.5">
            <span className="text-sm font-medium text-[var(--color-text)]">{user.fullName}</span>
            <span className="text-xs text-[var(--color-text-muted)]">{user.email}</span>
            <span className="text-xs text-[var(--color-text-muted)]">{t(`role.${user.role}`)}</span>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => logout.mutate()} disabled={logout.isPending}>
          <LogOut aria-hidden className="size-4" />
          {logout.isPending ? t('auth.loggingOut') : t('auth.logOut')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

const LANGUAGE_LABELS: Record<SupportedLanguage, string> = { en: 'EN', 'pt-BR': 'PT', es: 'ES' }

function resolveLanguage(language: string): SupportedLanguage {
  if (language.startsWith('pt')) return 'pt-BR'
  if (language.startsWith('es')) return 'es'
  return 'en'
}

function LanguageMenu() {
  const { t, i18n } = useTranslation()
  const current = resolveLanguage(i18n.language)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={t('nav.language')}
        className="rounded-md border border-[var(--color-border)] px-2 py-1.5 text-xs font-medium hover:bg-[var(--color-bg-subtle)]"
      >
        {LANGUAGE_LABELS[current]}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {SUPPORTED_LANGUAGES.map((language) => (
          <DropdownMenuItem key={language} onSelect={() => void i18n.changeLanguage(language)}>
            {LANGUAGE_LABELS[language]}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function AppShell() {
  const { t } = useTranslation()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const { theme, toggleTheme } = useTheme()
  const location = useLocation()
  const prefersReducedMotion = usePrefersReducedMotion()
  const openButtonRef = useRef<HTMLButtonElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  function closeDrawer() {
    setDrawerOpen(false)
    openButtonRef.current?.focus()
  }

  useEffect(() => {
    if (drawerOpen) closeButtonRef.current?.focus()
  }, [drawerOpen])

  return (
    <div className="flex min-h-svh">
      {/* Desktop sidebar */}
      <aside className="hidden w-56 shrink-0 border-r border-[var(--color-border)] bg-[var(--color-bg-subtle)] md:block">
        <div className="flex items-center gap-2 border-b border-[var(--color-border)] px-4 py-4">
          <PigeonMark className="size-4 text-[var(--color-text-muted)]" />
          <p className="text-sm font-medium">{t('app.shortName')}</p>
        </div>
        <NavLinks layoutGroupId="desktop" />
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            className="fixed inset-0 z-40 md:hidden"
            onKeyDown={(event) => {
              if (event.key === 'Escape') closeDrawer()
            }}
          >
            <motion.button
              type="button"
              aria-label={t('nav.closeNavigation')}
              className="absolute inset-0 bg-black/40"
              onClick={closeDrawer}
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
            />
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label={t('nav.navigation')}
              className="relative z-50 h-full w-64 bg-[var(--color-bg)] shadow-lg"
              initial={prefersReducedMotion ? { x: 0 } : { x: '-100%' }}
              animate={{ x: 0 }}
              exit={prefersReducedMotion ? { x: 0 } : { x: '-100%' }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.25, ease: 'easeOut' }}
            >
              <div className="flex items-center justify-between border-b border-[var(--color-border)] px-4 py-4">
                <div className="flex items-center gap-2">
                  <PigeonMark className="size-4 text-[var(--color-text-muted)]" />
                  <p className="text-sm font-medium">{t('app.shortName')}</p>
                </div>
                <button
                  ref={closeButtonRef}
                  type="button"
                  aria-label={t('nav.closeNavigation')}
                  className="text-[var(--color-text-muted)]"
                  onClick={closeDrawer}
                >
                  <X aria-hidden className="size-4" />
                </button>
              </div>
              <NavLinks onNavigate={closeDrawer} layoutGroupId="mobile" />
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col" inert={drawerOpen}>
        <header className="flex items-center justify-between gap-3 border-b border-[var(--color-border)] px-4 py-3">
          <button
            ref={openButtonRef}
            type="button"
            aria-label={t('nav.openNavigation')}
            className="rounded-md border border-[var(--color-border)] px-2 py-1 text-sm md:hidden"
            onClick={() => setDrawerOpen(true)}
          >
            <Menu aria-hidden className="size-4" />
          </button>
          <span className="hidden text-sm font-medium md:block">{t('app.name')}</span>
          <div className="flex items-center gap-2">
            <LanguageMenu />
            <button
              type="button"
              onClick={toggleTheme}
              className="rounded-md border border-[var(--color-border)] p-1.5 text-sm hover:bg-[var(--color-bg-subtle)]"
              aria-label={t('nav.toggleTheme')}
            >
              {theme === 'dark' ? <Sun aria-hidden className="size-4" /> : <Moon aria-hidden className="size-4" />}
            </button>
            <UserMenu />
          </div>
        </header>

        <main className="flex-1 overflow-auto p-4 md:p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
            >
              <Suspense fallback={<RouteLoadingFallback />}>
                <Outlet />
              </Suspense>
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  )
}
