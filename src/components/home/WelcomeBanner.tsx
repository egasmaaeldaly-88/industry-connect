import { useI18n } from '../../lib/i18n/LanguageContext.tsx'
import { HeroIllustration } from '../brand/HeroIllustration.tsx'

export function WelcomeBanner() {
  const { strings } = useI18n()
  return (
    <section className="welcome">
      <div className="welcome__text-block">
        <h1 className="welcome__title">{strings.home.welcomeTitle}</h1>
        <p className="welcome__text">{strings.home.welcomeText}</p>
      </div>
      <HeroIllustration className="welcome__art" />
    </section>
  )
}
