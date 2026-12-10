export type Lang = 'ar' | 'en'
export type Direction = 'rtl' | 'ltr'

export const DEFAULT_LANG: Lang = 'ar'
export const LANG_STORAGE_KEY = 'industry-connect-lang'

/** Anything other than a stored "en" means Arabic, the default. */
export function parseLang(value: unknown): Lang {
  return value === 'en' ? 'en' : 'ar'
}

export function getDirection(lang: Lang): Direction {
  return lang === 'ar' ? 'rtl' : 'ltr'
}

/** The remembered choice on this device. Never throws (storage can be blocked). */
export function readStoredLang(): Lang {
  try {
    return parseLang(window.localStorage.getItem(LANG_STORAGE_KEY))
  } catch {
    return DEFAULT_LANG
  }
}

export function storeLang(lang: Lang): void {
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, lang)
  } catch {
    // Storage is blocked or full: the choice simply is not remembered.
  }
}

/** Sets the page language and direction (RTL/LTR) on the <html> element. */
export function applyDocumentLanguage(lang: Lang): void {
  document.documentElement.lang = lang
  document.documentElement.dir = getDirection(lang)
}
