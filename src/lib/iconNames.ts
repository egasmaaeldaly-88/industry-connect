export const SECTOR_ICON_NAMES = [
  'factory',
  'gear',
  'bolt',
  'flask',
  'box',
  'layers',
  'bricks',
  'shirt',
  'chair',
  'leaf',
  'truck',
  'chip',
  'droplet',
] as const

export const UI_ICON_NAMES = [
  'search',
  'menu',
  'close',
  'globe',
  'grid',
  'hall',
  'booth',
  'store',
  'chat',
  'phone',
  'share',
  'arrow',
] as const

export type SectorIconName = (typeof SECTOR_ICON_NAMES)[number]
export type IconName = SectorIconName | (typeof UI_ICON_NAMES)[number]
