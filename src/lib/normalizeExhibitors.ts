import type { Exhibitor } from '../types/exhibitor.ts'

function text(value: unknown): string | null {
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : null
}

function textList(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim())
    .filter((item) => item !== '')
}

/**
 * Defensive check of data coming from JSON. Keeps only published records that have
 * an id, name and sector, drops duplicate ids, and tolerates missing optional fields
 * (including the optional English ones).
 */
export function normalizeExhibitors(raw: unknown): Exhibitor[] {
  if (!Array.isArray(raw)) return []

  const seen = new Set<string>()
  const result: Exhibitor[] = []

  for (const item of raw as unknown[]) {
    if (typeof item !== 'object' || item === null) continue
    const record = item as Record<string, unknown>

    const id = text(record.id)
    const name = text(record.name)
    const sector = text(record.sector)
    if (!id || !name || !sector) continue
    if (record.isPublished !== true) continue
    if (seen.has(id)) continue
    seen.add(id)

    result.push({
      id,
      name,
      sector,
      description: text(record.description),
      products: textList(record.products),
      services: textList(record.services),
      hall: text(record.hall),
      booth: text(record.booth),
      website: text(record.website),
      phone: text(record.phone),
      whatsapp: text(record.whatsapp),
      logoUrl: text(record.logoUrl),
      isPublished: true,
      nameEn: text(record.nameEn),
      sectorEn: text(record.sectorEn),
      descriptionEn: text(record.descriptionEn),
      productsEn: textList(record.productsEn),
      servicesEn: textList(record.servicesEn),
    })
  }

  return result
}
