// Pure CSV-row processing for `npm run import` (no file access, no dependencies).
// Rules follow TECHNICAL_CONTRACT.md ("Static data" and "WhatsApp contact").
// Keep cleanWhatsApp() in sync with src/lib/whatsapp.ts.

/** @typedef {import('../../src/types/exhibitor.ts').Exhibitor} Exhibitor */

// Optional English columns (STEP_05B). Empty or missing English columns are never errors.
export const ENGLISH_COLUMNS = ['name_en', 'sector_en', 'description_en', 'products_en', 'services_en']
export const COLUMNS = [
  'id', 'name', 'sector', 'description', 'products', 'services',
  'hall', 'booth', 'website', 'phone', 'whatsapp', 'logo', 'publish',
  ...ENGLISH_COLUMNS,
]
export const REQUIRED_COLUMNS = ['id', 'name', 'sector', 'publish']

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/
const WHATSAPP_PATTERN = /^\+\d{8,15}$/
const TRUE_VALUES = new Set(['yes', 'y', 'true', '1', 'publish', 'published', 'نعم', 'منشور', 'نشر'])
const FALSE_VALUES = new Set(['no', 'n', 'false', '0', 'unpublished', 'لا', 'غير منشور'])

/** Picks the CSV delimiter from the header line (Excel in some regions uses ";" or tabs). */
export function pickDelimiter(text) {
  const firstLine = text.split(/\r?\n/, 1)[0] ?? ''
  const candidates = [',', ';', '\t']
  let best = ','
  let bestCount = -1
  for (const candidate of candidates) {
    const count = firstLine.split(candidate).length - 1
    if (count > bestCount) {
      best = candidate
      bestCount = count
    }
  }
  return best
}

/**
 * Reports required and missing/unknown columns (header names are matched in lower case).
 * The English columns are reported separately (englishPresent), not as "missing".
 */
export function checkHeaders(fields) {
  const present = new Set(fields.map((f) => f.trim().toLowerCase()))
  return {
    missingRequired: REQUIRED_COLUMNS.filter((c) => !present.has(c)),
    missingOptional: COLUMNS.filter(
      (c) => !REQUIRED_COLUMNS.includes(c) && !ENGLISH_COLUMNS.includes(c) && !present.has(c),
    ),
    englishPresent: ENGLISH_COLUMNS.filter((c) => present.has(c)),
    unknown: [...present].filter((c) => c && !COLUMNS.includes(c)),
  }
}

/** Returns "yes", "no" or "invalid". An empty cell means "no" (the safe default). */
export function parsePublish(value) {
  const s = String(value ?? '').trim().toLowerCase().replace(/\s+/g, ' ')
  if (s === '') return 'no'
  if (TRUE_VALUES.has(s)) return 'yes'
  if (FALSE_VALUES.has(s)) return 'no'
  return 'invalid'
}

/** Contract rules: strip spaces, dashes, brackets; leading 00 -> +; never guess a country code. */
export function cleanWhatsApp(raw) {
  let value = String(raw ?? '').trim().replace(/[\s\-()[\]]/g, '')
  if (value.startsWith('00')) value = `+${value.slice(2)}`
  return WHATSAPP_PATTERN.test(value) ? value : null
}

export function splitList(value) {
  return String(value ?? '')
    .split(/[;؛]/)
    .map((item) => item.trim())
    .filter(Boolean)
}

// Same rules as normalizeArabic() in src/lib/arabic.ts (keep in sync; a test compares them).
// Used only to decide which sector spellings are the same Arabic sector.
const ARABIC_MARKS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g
export function normalizeArabic(input) {
  return String(input ?? '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(ARABIC_MARKS, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Companies in the same Arabic sector must show one English sector name. The first non-empty
 * sector_en (in file order) wins. Different values are reported as warnings; values that only
 * differ in case or spacing are made the same silently. Companies with no sector_en are left
 * alone (their sector shows in Arabic, as the fallback rule says).
 * @param {Array<{ exhibitor: Exhibitor, rowNumber: number }>} entries
 * @param {(entry: { exhibitor: Exhibitor, rowNumber: number }, message: string) => void} warn
 */
function unifySectorEnglish(entries, warn) {
  const firstBySector = new Map()
  for (const entry of entries) {
    const english = entry.exhibitor.sectorEn
    if (!english) continue
    const key = normalizeArabic(entry.exhibitor.sector)
    if (!firstBySector.has(key)) firstBySector.set(key, english)
  }
  const sameText = (a, b) => a.replace(/\s+/g, ' ').trim().toLowerCase() === b.replace(/\s+/g, ' ').trim().toLowerCase()
  for (const entry of entries) {
    const english = entry.exhibitor.sectorEn
    if (!english) continue
    const first = firstBySector.get(normalizeArabic(entry.exhibitor.sector))
    if (english === first) continue
    if (!sameText(english, first)) {
      warn(
        entry,
        `sector_en "${english}" differs from "${first}" used for the same Arabic sector "${entry.exhibitor.sector}"; "${first}" used`,
      )
    }
    entry.exhibitor.sectorEn = first
  }
}

function isHttpUrl(value) {
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

function isPhone(value) {
  return /^[+\d\s\-().]{5,25}$/.test(value) && (value.match(/\d/g) ?? []).length >= 5
}

/**
 * @param {Record<string, string>[]} rows  parsed CSV rows keyed by lower-case header
 * @param {{ badRows?: Map<number, string> }} [options]  rows (0-based) the parser flagged as malformed
 * Row numbers in messages are spreadsheet rows: the first data row is row 2.
 */
export function processRows(rows, options = {}) {
  const badRows = options.badRows ?? new Map()
  const errors = []
  const warnings = []
  let unpublished = 0

  const candidates = []

  rows.forEach((row, i) => {
    const rowNumber = i + 2
    const get = (key) => String(row[key] ?? '').trim()

    if (badRows.has(i)) {
      errors.push({ row: rowNumber, id: get('id'), message: badRows.get(i) })
      return
    }

    const publish = parsePublish(get('publish'))
    if (publish === 'no') {
      unpublished += 1 // never read further: unpublished data must not leave the CSV
      return
    }
    if (publish === 'invalid') {
      errors.push({
        row: rowNumber,
        id: get('id'),
        message: `publish value "${get('publish')}" is not recognised (use yes or no); row left out`,
      })
      return
    }

    const id = get('id')
    const name = get('name')
    const sector = get('sector')
    const problems = []
    if (!id) problems.push('id is missing')
    else if (!ID_PATTERN.test(id)) {
      problems.push('id must use only English letters, digits, "-" or "_" (max 64 characters)')
    }
    if (!name) problems.push('name is missing')
    if (!sector) problems.push('sector is missing')
    if (problems.length > 0) {
      errors.push({ row: rowNumber, id, message: `${problems.join('; ')}; row left out` })
      return
    }

    candidates.push({ row, rowNumber, id, name, sector })
  })

  // Duplicate ids: leave out every row that shares one, so no company is shown under the wrong id.
  const countById = new Map()
  for (const c of candidates) countById.set(c.id, (countById.get(c.id) ?? 0) + 1)

  /** @type {Array<{ exhibitor: Exhibitor, rowNumber: number }>} */
  const entries = []

  for (const c of candidates) {
    if (countById.get(c.id) > 1) {
      errors.push({
        row: c.rowNumber,
        id: c.id,
        message: `duplicate id "${c.id}" (used ${countById.get(c.id)} times); all rows with this id left out`,
      })
      continue
    }

    const get = (key) => String(c.row[key] ?? '').trim()
    const optional = (key) => get(key) || null
    const warn = (message) => warnings.push({ row: c.rowNumber, id: c.id, message })

    let website = optional('website')
    if (website && !isHttpUrl(website)) {
      warn(`website "${website}" is not a valid http(s) address; left out`)
      website = null
    }

    let logoUrl = optional('logo')
    if (logoUrl && !isHttpUrl(logoUrl)) {
      warn(`logo "${logoUrl}" is not a valid http(s) address; left out`)
      logoUrl = null
    }

    let phone = optional('phone')
    if (phone && !isPhone(phone)) {
      warn(`phone "${phone}" does not look like a phone number; left out`)
      phone = null
    }

    let whatsapp = null
    const whatsappRaw = get('whatsapp')
    if (whatsappRaw) {
      whatsapp = cleanWhatsApp(whatsappRaw)
      if (!whatsapp) {
        warn(
          `whatsapp "${whatsappRaw}" is not valid; use international format with + (or 00) and the country code, 8 to 15 digits; left out`,
        )
      }
    }

    /** @type {Exhibitor} */
    const exhibitor = {
      id: c.id,
      name: c.name,
      sector: c.sector,
      description: optional('description'),
      products: splitList(get('products')),
      services: splitList(get('services')),
      hall: optional('hall'),
      booth: optional('booth'),
      website,
      phone,
      whatsapp,
      logoUrl,
      isPublished: true,
    }

    // Optional English data: a field is written only when the CSV gives a value, so a file
    // without English columns produces exactly the same output as before STEP_05B.
    const nameEn = optional('name_en')
    const sectorEn = optional('sector_en')
    const descriptionEn = optional('description_en')
    const productsEn = splitList(get('products_en'))
    const servicesEn = splitList(get('services_en'))
    if (nameEn) exhibitor.nameEn = nameEn
    if (sectorEn) exhibitor.sectorEn = sectorEn
    if (descriptionEn) exhibitor.descriptionEn = descriptionEn
    if (productsEn.length > 0) exhibitor.productsEn = productsEn
    if (servicesEn.length > 0) exhibitor.servicesEn = servicesEn

    entries.push({ exhibitor, rowNumber: c.rowNumber })
  }

  unifySectorEnglish(entries, (entry, message) =>
    warnings.push({ row: entry.rowNumber, id: entry.exhibitor.id, message }),
  )
  const exhibitors = entries.map((entry) => entry.exhibitor)

  return {
    exhibitors,
    errors,
    warnings,
    stats: {
      totalRows: rows.length,
      published: exhibitors.length,
      unpublished,
      invalid: errors.length,
    },
  }
}
