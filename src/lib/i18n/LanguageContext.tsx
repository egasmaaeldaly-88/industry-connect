import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { getStrings } from './index.ts'
import type { Strings } from './index.ts'
import { applyDocumentLanguage, getDirection, readStoredLang, storeLang } from './language.ts'
import type { Direction, Lang } from './language.ts'

type LanguageContextValue = {
  lang: Lang
  dir: Direction
  strings: Strings
  setLang: (lang: Lang) => void
  toggleLang: () => void
}

const LanguageContext = createContext<LanguageContextValue | null>(null)

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(readStoredLang)

  // Keeps <html lang> and <html dir> in step with the chosen language.
  useEffect(() => {
    applyDocumentLanguage(lang)
  }, [lang])

  const setLang = useCallback((next: Lang) => {
    storeLang(next)
    setLangState(next)
  }, [])

  const toggleLang = useCallback(() => {
    setLangState((current) => {
      const next: Lang = current === 'ar' ? 'en' : 'ar'
      storeLang(next)
      return next
    })
  }, [])

  const value = useMemo<LanguageContextValue>(
    () => ({ lang, dir: getDirection(lang), strings: getStrings(lang), setLang, toggleLang }),
    [lang, setLang, toggleLang],
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useI18n(): LanguageContextValue {
  const value = useContext(LanguageContext)
  if (!value) throw new Error('useI18n must be used inside LanguageProvider')
  return value
}
