import { lazy, Suspense, type FormEvent, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate } from 'react-router-dom'
import { PigeonMark } from '../../components/brand/PigeonMark'
import { ApiError } from '../../lib/api/client'
import { getApiErrorMessage } from '../../lib/api/errorMessages'
import { Button } from '../../components/ui/button'
import { Card, CardContent } from '../../components/ui/card'
import { Input } from '../../components/ui/input'
import { Label } from '../../components/ui/label'
import { usePrefersReducedMotion } from '../../lib/usePrefersReducedMotion'
import { useAuthStore } from './authStore'
import { useLogin } from './hooks'
import type { TFunction } from 'i18next'

const LoginShowcasePanel = lazy(() => import('./LoginShowcasePanel'))

function getLoginErrorMessage(t: TFunction, error: unknown): string {
  if (error instanceof ApiError && error.status === 401) return t('auth.invalidCredentials')
  return getApiErrorMessage(t, error)
}

/** Zero-motion, zero-WebGL stand-in: the Suspense fallback and the full
 * prefers-reduced-motion replacement for the decorative panel. */
function StaticShowcasePanel() {
  const { t } = useTranslation()
  return (
    <div className="relative flex h-full flex-col items-start justify-end overflow-hidden bg-[var(--color-text)] p-10">
      <PigeonMark className="absolute top-10 right-10 size-16 text-[var(--color-bg)] opacity-90" />
      <p className="text-2xl font-medium text-[var(--color-bg)]">{t('auth.title')}</p>
      <p className="mt-2 max-w-sm text-sm text-[var(--color-bg)]/70">{t('auth.showcaseSubtitle')}</p>
    </div>
  )
}

export function LoginPage() {
  const { t } = useTranslation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const login = useLogin()
  const status = useAuthStore((state) => state.status)
  const prefersReducedMotion = usePrefersReducedMotion()

  // Already signed in (e.g. silent refresh succeeded elsewhere) — bounce home.
  if (status === 'authenticated') {
    return <Navigate to="/" replace />
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    login.mutate({ email, password })
  }

  return (
    <main className="grid min-h-svh md:grid-cols-2">
      <div className="flex items-center justify-center px-4 py-12">
        <Card className="w-full max-w-sm">
          <CardContent className="flex flex-col gap-1">
            <h1 className="text-lg font-medium">{t('auth.title')}</h1>
            <p className="text-sm text-[var(--color-text-muted)]">{t('auth.subtitle')}</p>

            <form className="mt-6 flex flex-col gap-4" onSubmit={handleSubmit}>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="email">{t('auth.email')}</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="username"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  aria-invalid={login.isError || undefined}
                  aria-describedby={login.isError ? 'login-error' : undefined}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="password">{t('auth.password')}</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  aria-invalid={login.isError || undefined}
                  aria-describedby={login.isError ? 'login-error' : undefined}
                />
              </div>

              {login.isError && (
                <p id="login-error" role="alert" className="text-sm text-[var(--color-danger)]">
                  {getLoginErrorMessage(t, login.error)}
                </p>
              )}

              <Button type="submit" disabled={login.isPending} className="mt-2">
                {login.isPending ? t('auth.signingIn') : t('auth.signIn')}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <div className="hidden md:block">
        {prefersReducedMotion ? (
          <StaticShowcasePanel />
        ) : (
          <Suspense fallback={<StaticShowcasePanel />}>
            <LoginShowcasePanel />
          </Suspense>
        )}
      </div>
    </main>
  )
}
