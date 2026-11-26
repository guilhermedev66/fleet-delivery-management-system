import type { TFunction } from 'i18next'
import { ApiError } from './client'

/**
 * Generic, status/code-driven fallback for any ApiError a form doesn't give
 * a more specific (problemType-based) message for. Never reads `.message`
 * — per ApiError's own doc comment, that string isn't a stable, user-facing
 * value, just a debugging label.
 */
export function getApiErrorMessage(t: TFunction, error: unknown): string {
  if (!(error instanceof ApiError)) return t('errors.unknown')

  switch (error.status) {
    case 0:
      return t('errors.network')
    case 401:
      return t('errors.unauthorized')
    case 403:
      return t('errors.forbidden')
    case 404:
      return t('errors.notFound')
    case 409:
      return t('errors.conflict')
    case 400:
    case 422:
      return t('errors.validation')
    default:
      return error.status >= 500 ? t('errors.server') : t('errors.unknown')
  }
}
