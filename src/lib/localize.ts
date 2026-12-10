import type { Exhibitor } from '../types/exhibitor.ts'
import { normalizeArabic } from './arabic.ts'
import type { Lang } from './i18n/language.ts'

// Which text to show for the current language. In English mode an English value is used when
// it exists; a missing one falls back to the Arabic value, field by field. Arabic mode never
// looks at the English fields. hall and booth are not localised (shown as supplied).

/** Normalised Arabic sector -> its English name. */
export type SectorEnglishMap = ReadonlyMap<string, string>

function pick(english: string | null | undefined, arabic: string, lang: Lang): string {
  return lang === 'en' && english ? english : arabic
}

function pickList(english: string[] | undefined, arabic: string[], lang: Lang): string[] {
  return lang === 'en' && english && english.length > 0 ? english : arabic
}

/**
 * The English name of each Arabic sector: the first company of that sector (in list order)
 * that has one. The side panel, the chips, the cards and the profile all use this, so a
 * sector has the same English name everywhere, even for a company with no English data.
 */
export function buildSectorEnglishMap(list: Exhibitor[]): SectorEnglishMap {
  const names = new Map<string, string>()
  for (const exhibitor of list) {
    const key = normalizeArabic(exhibitor.sector)
    if (key && exhibitor.sectorEn && !names.has(key)) names.set(key, exhibitor.sectorEn)
  }
  return names
}

/** The English sector name of one company: its sector's name, else its own, else none. */
export function sectorEnglishName(
  exhibitor: Exhibitor,
  sectorEnglish?: SectorEnglishMap,
): string | null {
  return sectorEnglish?.get(normalizeArabic(exhibitor.sector)) ?? exhibitor.sectorEn ?? null
}

export function localName(exhibitor: Exhibitor, lang: Lang): string {
  return pick(exhibitor.nameEn, exhibitor.name, lang)
}

/**
 * The sector badge text. Pass the map from buildSectorEnglishMap so that a company without
 * its own English sector still shows its sector's English name.
 */
export function localSector(
  exhibitor: Exhibitor,
  lang: Lang,
  sectorEnglish?: SectorEnglishMap,
): string {
  return pick(sectorEnglishName(exhibitor, sectorEnglish), exhibitor.sector, lang)
}

export function localDescription(exhibitor: Exhibitor, lang: Lang): string | null {
  const arabic = exhibitor.description ?? null
  if (lang === 'en' && exhibitor.descriptionEn) return exhibitor.descriptionEn
  return arabic
}

export function localProducts(exhibitor: Exhibitor, lang: Lang): string[] {
  return pickList(exhibitor.productsEn, exhibitor.products, lang)
}

export function localServices(exhibitor: Exhibitor, lang: Lang): string[] {
  return pickList(exhibitor.servicesEn, exhibitor.services, lang)
}
