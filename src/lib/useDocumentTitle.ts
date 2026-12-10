import { useEffect } from 'react'
import { withDemoSuffix } from '../demoInfo.ts'
import { useI18n } from './i18n/LanguageContext.tsx'
import { IS_DEMO } from './runtimeMode.ts'

/** Sets the browser tab title. In the demo build the title ends with (تجريبي) / (Demo). */
export function useDocumentTitle(title: string) {
  const { lang } = useI18n()
  const fullTitle = IS_DEMO ? withDemoSuffix(title, lang) : title
  useEffect(() => {
    const previous = document.title
    document.title = fullTitle
    return () => {
      document.title = previous
    }
  }, [fullTitle])
}
