import { ar } from './ar.ts'
import type { Strings } from './ar.ts'
import { en } from './en.ts'
import type { Lang } from './language.ts'

export type { Strings }

export function getStrings(lang: Lang): Strings {
  return lang === 'en' ? en : ar
}
