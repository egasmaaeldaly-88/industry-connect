import { normalizeArabic } from './arabic.ts'
import type { SectorIconName } from './iconNames.ts'

// Keywords (Arabic and English) that choose an icon for a sector name.
// The first matching rule wins, so the more specific rules come first.
// Unknown sectors get the generic "factory" icon. To support a new sector, add a keyword here.
const RULES: Array<{ icon: SectorIconName; keywords: string[] }> = [
  { icon: 'leaf', keywords: ['غذ', 'زراع', 'food', 'agri'] },
  { icon: 'flask', keywords: ['كيماو', 'كيميا', 'دواء', 'دوائ', 'طلاء', 'دهان', 'chemic', 'pharma', 'paint'] },
  { icon: 'shirt', keywords: ['نسيج', 'ملابس', 'غزل', 'قطن', 'جلود', 'textile', 'cloth', 'garment', 'leather'] },
  { icon: 'chair', keywords: ['اثاث', 'خشب', 'furniture', 'wood'] },
  { icon: 'bricks', keywords: ['بناء', 'اسمنت', 'سيراميك', 'رخام', 'زجاج', 'construct', 'building', 'cement', 'ceramic', 'glass'] },
  { icon: 'chip', keywords: ['الكترون', 'تكنولوج', 'برمج', 'electronic', 'technolog', 'software'] },
  { icon: 'bolt', keywords: ['كهرب', 'طاقه', 'electric', 'energy', 'power'] },
  { icon: 'box', keywords: ['تغليف', 'تعبئه', 'ورق', 'طباعه', 'packag', 'paper', 'print'] },
  { icon: 'layers', keywords: ['بلاستيك', 'مطاط', 'plastic', 'rubber'] },
  { icon: 'truck', keywords: ['نقل', 'لوجست', 'شحن', 'transport', 'logist', 'shipping'] },
  { icon: 'droplet', keywords: ['مياه', 'ماء', 'نفط', 'بترول', 'water', 'oil', 'petrol', 'gas'] },
  { icon: 'gear', keywords: ['معدن', 'حديد', 'صلب', 'الومنيوم', 'ماكين', 'الات', 'معدات', 'هندس', 'metal', 'steel', 'iron', 'machin', 'engineer', 'equipment'] },
]

const NORMALIZED_RULES = RULES.map((rule) => ({
  icon: rule.icon,
  keywords: rule.keywords.map(normalizeArabic),
}))

export const DEFAULT_SECTOR_ICON: SectorIconName = 'factory'

export function sectorIcon(sector: string): SectorIconName {
  const text = normalizeArabic(sector)
  for (const rule of NORMALIZED_RULES) {
    if (rule.keywords.some((keyword) => text.includes(keyword))) return rule.icon
  }
  return DEFAULT_SECTOR_ICON
}

/**
 * Icon for a sector. The Arabic sector is used first (it never changes with the language);
 * the English name is tried only when the Arabic one gives the generic icon.
 */
export function sectorIconFor(arabic: string, english?: string | null): SectorIconName {
  const fromArabic = sectorIcon(arabic)
  if (fromArabic !== DEFAULT_SECTOR_ICON || !english) return fromArabic
  return sectorIcon(english)
}
