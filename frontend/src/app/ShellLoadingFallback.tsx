import { useTranslation } from 'react-i18next'

export function ShellLoadingFallback() {
  const { t } = useTranslation()
  return (
    <div className="flex min-h-svh items-center justify-center">
      <p className="text-sm text-[var(--color-text-muted)]">{t('common.loading')}</p>
    </div>
  )
}
