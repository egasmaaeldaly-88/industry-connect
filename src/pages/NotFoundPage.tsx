import { Link } from 'react-router-dom'
import { buttonClassName } from '../components/ui/Button.tsx'
import { EmptyState } from '../components/ui/EmptyState.tsx'
import { APP_NAME } from '../appInfo.ts'
import { useI18n } from '../lib/i18n/LanguageContext.tsx'
import { useDocumentTitle } from '../lib/useDocumentTitle.ts'

export function NotFoundPage() {
  const { strings } = useI18n()
  // Same text as the page's own title in production; the demo build adds its suffix.
  useDocumentTitle(APP_NAME)
  return (
    <EmptyState
      title={strings.notFound.title}
      description={strings.notFound.description}
      action={
        <Link to="/" className={buttonClassName({ variant: 'primary', fullWidth: true })}>
          {strings.notFound.backToDirectory}
        </Link>
      }
    />
  )
}
