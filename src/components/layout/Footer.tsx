import { useI18n } from '../../lib/i18n/LanguageContext.tsx'

export function Footer() {
  const { strings } = useI18n()
  return (
    <footer className="site-footer">
      <div className="container">
        <p>{strings.footer.note}</p>
      </div>
    </footer>
  )
}
