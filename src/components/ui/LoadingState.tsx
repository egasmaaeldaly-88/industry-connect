import { useI18n } from '../../lib/i18n/LanguageContext.tsx'

type LoadingStateProps = {
  message?: string
}

export function LoadingState({ message }: LoadingStateProps) {
  const { strings } = useI18n()
  return (
    <div className="state" role="status" aria-live="polite">
      <div className="spinner" aria-hidden="true" />
      <p className="state__text">{message ?? strings.states.loading}</p>
    </div>
  )
}
