import type { Exhibitor } from '../types/exhibitor.ts'
import { normalizeArabic } from './arabic.ts'
import type { IconName } from './iconNames.ts'
import type { SectorOption } from './search.ts'
import { findSectorByLabel } from './search.ts'
import { sectorIconFor } from './sectorIcons.ts'

export type NavItem = { id: string; label: string; icon: IconName; to: string }

export const ALL_ITEM_ID = 'all'

/** Directory address filtered to one sector. Always the Arabic sector, so the link works in both languages. */
export function sectorLink(arabicSector: string): string {
  return `/?${new URLSearchParams({ sector: arabicSector }).toString()}`
}

/**
 * The side-panel items, built from a list: "All exhibitors" first, then one item per sector.
 * To add another item later, add an entry to the returned list.
 */
export function buildNavItems(sectors: SectorOption[], allLabel: string): NavItem[] {
  return [
    { id: ALL_ITEM_ID, label: allLabel, icon: 'grid', to: '/' },
    ...sectors.map(
      (sector): NavItem => ({
        id: sector.key,
        label: sector.label,
        icon: sectorIconFor(sector.value, sector.english),
        to: sectorLink(sector.value),
      }),
    ),
  ]
}

/** Which item is active: the chosen sector on the directory, the company's sector on a profile. */
export function activeNavId(
  pathname: string,
  sectorParam: string | null,
  sectors: SectorOption[],
  exhibitors: Exhibitor[],
): string | null {
  if (pathname === '/') return findSectorByLabel(sectors, sectorParam)?.key ?? ALL_ITEM_ID
  const match = /^\/exhibitors\/([^/]+)\/?$/.exec(pathname)
  if (!match) return null
  let id: string
  try {
    id = decodeURIComponent(match[1])
  } catch {
    return null
  }
  const exhibitor = exhibitors.find((item) => item.id === id)
  return exhibitor ? normalizeArabic(exhibitor.sector) : null
}
