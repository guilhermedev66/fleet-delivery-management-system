import { useTranslation } from 'react-i18next'
import AnimatedGradient from '../../components/animated-gradient'
import { BlurReveal } from '../../components/blur-reveal'
import { PigeonHeroMark } from '../../components/brand/PigeonMark'
import { useTheme } from '../../app/useTheme'

/**
 * Decorative right-hand panel for the desktop login screen. Lazy-loaded from
 * LoginPage (pulls in `three`-free but still WebGL-based rendering) and
 * skipped entirely under prefers-reduced-motion in favor of a static panel.
 */
export default function LoginShowcasePanel() {
  const { theme } = useTheme()
  const { t } = useTranslation()

  return (
    <div className="relative flex h-full flex-col items-start justify-end overflow-hidden p-10">
      <AnimatedGradient config={{ preset: 'Prism' }} theme={theme} />
      <PigeonHeroMark className="absolute top-10 right-10 size-48 opacity-90" />
      {/* Decorative only — the page's one real heading is in the form panel. */}
      <BlurReveal as="p" className="text-2xl font-medium text-white" speedReveal={1.2}>
        {t('auth.title')}
      </BlurReveal>
      <p className="mt-2 max-w-sm text-sm text-white/70">{t('auth.showcaseSubtitle')}</p>
    </div>
  )
}
