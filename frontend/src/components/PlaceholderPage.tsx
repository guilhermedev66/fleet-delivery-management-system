import { useTranslation } from 'react-i18next'

export function PlaceholderPage({ titleKey }: { titleKey: string }) {
  const { t } = useTranslation()
  return (
    <div className="flex flex-col gap-2">
      <h1 className="text-xl font-semibold">{t(titleKey)}</h1>
      <p className="text-[var(--color-text-muted)]">{t('common.comingSoonBody')}</p>
    </div>
  )
}
