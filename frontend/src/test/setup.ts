import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'
import i18n from '../i18n/config'

// Tests assert on literal English copy — pin the language regardless of the
// detector's localStorage/navigator result so existing assertions don't
// break depending on run order or CI locale.
void i18n.changeLanguage('en')

// vite.config.ts doesn't set test.globals, so testing-library's automatic
// afterEach(cleanup) never registers — without this, multiple render() calls
// in the same test file stack up in the jsdom document instead of each test
// getting a fresh tree.
afterEach(() => {
  cleanup()
})

// jsdom has no real canvas/WebGL backend — decorative canvas components
// (Spell UI's fallback-avatar, animated-gradient) already null-check the
// context and no-op, but jsdom's own stub logs a noisy "Not implemented"
// console error on every call. Short-circuit it to a quiet `null`.
HTMLCanvasElement.prototype.getContext = (() => null) as typeof HTMLCanvasElement.prototype.getContext

// jsdom doesn't implement matchMedia — anything reading prefers-reduced-motion
// (or any other media query) would throw without this. Reports "no preference"
// (matches: false) for every query, which is the right default for tests.
if (!window.matchMedia) {
  window.matchMedia = (query: string) =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }) as MediaQueryList
}
