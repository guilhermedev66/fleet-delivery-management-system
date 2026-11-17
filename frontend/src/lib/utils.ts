export { cn } from 'cn'

/**
 * Combine class name fragments, dropping falsy values.
 * Kept for existing call sites; prefer `cn` for new code that needs
 * Tailwind class merging.
 */
export function cx(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ')
}
