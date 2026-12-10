import { useI18n } from '../../lib/i18n/LanguageContext.tsx'
import { Button } from './Button.tsx'

type ErrorStateProps = {
  title?: string
  description?: string
  onRetry?: () => void
}

export function ErrorState({ title, description, onRetry }: ErrorStateProps) {
  const { strings } = useI18n()
  return (
    <div className="state state--error" role="alert">
      <h2 className="state__title">{title ?? strings.states.errorTitle}</h2>
      <p className="state__text">{description ?? strings.states.errorDescription}</p>
      {onRetry ? (
        <div className="state__action">
          <Button variant="secondary" fullWidth onClick={onRetry}>
            {strings.states.retry}
          </Button>
        </div>
      ) : null}
    </div>
  )
}
