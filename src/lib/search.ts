import type { Exhibitor } from '../types/exhibitor.ts'
import { normalizeArabic } from './arabic.ts'
import type { Lang } from './i18n/language.ts'
import { buildSectorEnglishMap, localName, localProducts, localSector, localServices } from './localize.ts'

/**
 * A sector for filters and the side panel.
 * - key: the normalised ARABIC sector. Filters work on this, so the choice survives a language switch.
 * - value: the Arabic sector as supplied. It goes into the address (?sector=...), in both languages.
 * - label: what is shown (English in English mode when English data exists, otherwise Arabic).
 * - english: the English name, if any company of the sector has one (the first one found).
 */
export type SectorOption = { key: string; value: string; label: string; english: string | null }
export type SearchEntry = { exhibitor: Exhibitor; haystack: string; sectorKey: string }

/**
 * Pre-computes normalised searchable text (name, sector, products, services) per exhibitor,
 * in the text of the given language (Arabic by default).
 */
export function buildSearchIndex(list: Exhibitor[], lang: Lang = 'ar'): SearchEntry[] {
  const sectorEnglish = buildSectorEnglishMap(list)
  return list.map((exhibitor) => ({
    exhibitor,
    sectorKey: normalizeArabic(exhibitor.sector),
    haystack: [
      localName(exhibitor, lang),
      localSector(exhibitor, lang, sectorEnglish),
      ...localProducts(exhibitor, lang),
      ...localServices(exhibitor, lang),
    ]
      .map(normalizeArabic)
      .join(' | '),
  }))
}

/**
 * Unique sectors (Arabic spelling variants count as one), sorted in the order of the language.
 * The list comes from the data: nothing is fixed in the code.
 */
export function getSectorOptions(list: Exhibitor[], lang: Lang = 'ar'): SectorOption[] {
  const sectorEnglish = buildSectorEnglishMap(list)
  const byKey = new Map<string, { key: string; value: string; english: string | null }>()
  for (const exhibitor of list) {
    const key = normalizeArabic(exhibitor.sector)
    if (key && !byKey.has(key)) {
      byKey.set(key, { key, value: exhibitor.sector, english: sectorEnglish.get(key) ?? null })
    }
  }
  return [...byKey.values()]
    .map((item) => ({
      ...item,
      label: lang === 'en' && item.english ? item.english : item.value,
    }))
    .sort((a, b) => a.label.localeCompare(b.label, lang))
}

/** Matches a sector value from the URL (the Arabic sector) against the real sectors; unknown values give null. */
export function findSectorByLabel(
  options: SectorOption[],
  value: string | null,
): SectorOption | null {
  if (!value) return null
  const key = normalizeArabic(value)
  return options.find((option) => option.key === key) ?? null
}

/** Every word of the query must appear somewhere in the searchable text. */
export function filterExhibitors(
  index: SearchEntry[],
  query: string,
  sectorKey: string | null,
): Exhibitor[] {
  const words = normalizeArabic(query).split(' ').filter(Boolean)
  return index
    .filter((entry) => !sectorKey || entry.sectorKey === sectorKey)
    .filter((entry) => words.every((word) => entry.haystack.includes(word)))
    .map((entry) => entry.exhibitor)
}
