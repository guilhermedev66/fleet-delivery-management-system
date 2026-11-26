/** Date/time formatting that follows the active UI language (Intl, not the
 * browser's own locale) — pass `i18n.language` from `useTranslation()`. */
export function formatDateTime(iso: string, locale: string): string {
  return new Date(iso).toLocaleString(locale)
}

export function formatTime(iso: string, locale: string): string {
  return new Date(iso).toLocaleTimeString(locale)
}
