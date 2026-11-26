/** Shared semantic tone, matching StatusBadge's success/danger/warning/neutral variants. */
export type Tone = 'success' | 'danger' | 'warning' | 'neutral'

export const TONE_TEXT_CLASS: Record<Tone, string> = {
  success: 'text-[var(--badge-success-text)]',
  danger: 'text-[var(--badge-danger-text)]',
  warning: 'text-[var(--badge-warning-text)]',
  neutral: 'text-[var(--badge-neutral-text)]',
}

export const TONE_BG_CLASS: Record<Tone, string> = {
  success: 'bg-[var(--badge-success-bg)]',
  danger: 'bg-[var(--badge-danger-bg)]',
  warning: 'bg-[var(--badge-warning-bg)]',
  neutral: 'bg-[var(--badge-neutral-bg)]',
}
