import { useI18n } from '../../lib/i18n/LanguageContext.tsx'

/** One button, "عربي / English": the current language is highlighted, a press switches. */
export function LanguageToggle() {
  const { lang, strings, toggleLang } = useI18n()
  return (
    <button
      type="button"
      className="lang-toggle"
      onClick={toggleLang}
      aria-label={strings.language.switchLabel}
    >
      <span className={lang === 'ar' ? 'lang-toggle__option is-active' : 'lang-toggle__option'} lang="ar">
        عربي
      </span>
      <span aria-hidden="true">/</span>
      <span className={lang === 'en' ? 'lang-toggle__option is-active' : 'lang-toggle__option'} lang="en">
        English
      </span>
    </button>
  )
}
