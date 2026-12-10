import type { Exhibitor } from '../types/exhibitor.ts'
import { normalizeArabic } from './arabic.ts'

export type Summary = { exhibitors: number; sectors: number; halls: number }

/** Counts shown on the home page, calculated from the published data. */
export function summarize(list: Exhibitor[]): Summary {
  const sectors = new Set<string>()
  const halls = new Set<string>()
  for (const exhibitor of list) {
    const sector = normalizeArabic(exhibitor.sector)
    if (sector) sectors.add(sector)
    const hall = normalizeArabic(exhibitor.hall ?? '')
    if (hall) halls.add(hall)
  }
  return { exhibitors: list.length, sectors: sectors.size, halls: halls.size }
}
