import { DEMO_BANNER } from '../../demoInfo.ts'
import { useI18n } from '../../lib/i18n/LanguageContext.tsx'

/** Permanent banner of the demo build. It has no close button on purpose. */
export function DemoBanner() {
  const { lang } = useI18n()
  return (
    <div className="test-banner" role="note">
      {DEMO_BANNER[lang]}
    </div>
  )
}
