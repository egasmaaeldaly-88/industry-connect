// Unit tests for the pure logic. Run with:  npm run test:lib
// (uses Node's built-in test runner; no extra packages)
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { normalizeArabic } from '../src/lib/arabic.ts'
import { buildSearchIndex, filterExhibitors, findSectorByLabel, getSectorOptions } from '../src/lib/search.ts'
import { normalizeExhibitors } from '../src/lib/normalizeExhibitors.ts'
import { buildWhatsAppUrl, cleanWhatsAppNumber } from '../src/lib/whatsapp.ts'
import { safeHttpUrl, telHref } from '../src/lib/urls.ts'
import { ar } from '../src/lib/i18n/ar.ts'
import { en } from '../src/lib/i18n/en.ts'
import { getStrings } from '../src/lib/i18n/index.ts'
import { DEFAULT_LANG, getDirection, parseLang } from '../src/lib/i18n/language.ts'
import { sectorIcon, sectorIconFor } from '../src/lib/sectorIcons.ts'
import { buildSectorEnglishMap, localDescription, localName, localProducts, localSector, localServices, sectorEnglishName } from '../src/lib/localize.ts'
import { DEMO_BANNER, DEMO_SUFFIX, withDemoSuffix } from '../src/demoInfo.ts'
import { fixtureExhibitors } from '../src/data/fixtures/exhibitors.fixture.ts'
import { summarize } from '../src/lib/summary.ts'
import { getInitials } from '../src/lib/initials.ts'
import { activeNavId, buildNavItems, sectorLink } from '../src/lib/navItems.ts'
import { gearPath, sunburstPath } from '../src/lib/geometry.ts'
import { APP_NAME } from '../src/appInfo.ts'
import { checkHeaders, cleanWhatsApp, ENGLISH_COLUMNS, normalizeArabic as importNormalizeArabic, parsePublish, pickDelimiter, processRows, splitList } from './lib/import-core.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))

// ---------- Arabic normalisation ----------
test('normalizeArabic: alef, yaa, taa marbuta, diacritics, digits', () => {
  assert.equal(normalizeArabic('أحمد'), normalizeArabic('احمد'))
  assert.equal(normalizeArabic('إسلام'), normalizeArabic('اسلام'))
  assert.equal(normalizeArabic('آلات'), normalizeArabic('الات'))
  assert.equal(normalizeArabic('مستشفى'), normalizeArabic('مستشفي'))
  assert.equal(normalizeArabic('شركة'), normalizeArabic('شركه'))
  assert.equal(normalizeArabic('مُحَمَّد'), 'محمد')
  assert.equal(normalizeArabic('مـــحمد'), 'محمد')
  assert.equal(normalizeArabic('كشك ١٢'), 'كشك 12')
  assert.equal(normalizeArabic('  A-12   Hall '), 'a-12 hall')
})

// ---------- WhatsApp ----------
test('Arabic WhatsApp message is exactly the contract text', () => {
  assert.equal(
    ar.whatsapp.defaultMessage,
    'السلام عليكم، وصلت إليكم من خلال دليل المعرض الصناعي، وأرغب في الاستفسار عن منتجاتكم وخدماتكم.',
  )
})

test('English WhatsApp message is exactly the STEP_05 text', () => {
  assert.equal(
    en.whatsapp.defaultMessage,
    'Hello, I found your company through the Industry Connect exhibition directory. I would like to learn more about your products and services.',
  )
})

test('cleanWhatsAppNumber follows the contract', () => {
  assert.equal(cleanWhatsAppNumber('+1 (000) 000-0000'), '+10000000000')
  assert.equal(cleanWhatsAppNumber('0010000000000'), '+10000000000')
  assert.equal(cleanWhatsAppNumber('10000000000'), null) // no + or 00: never guess a country code
  assert.equal(cleanWhatsAppNumber('01000000000'), null)
  assert.equal(cleanWhatsAppNumber('+1234567'), null) // too short (7 digits)
  assert.equal(cleanWhatsAppNumber('+1234567890123456'), null) // too long (16 digits)
  assert.equal(cleanWhatsAppNumber('+12345678'), '+12345678') // 8 digits ok
  assert.equal(cleanWhatsAppNumber('غير صالح'), null)
  assert.equal(cleanWhatsAppNumber(null), null)
  assert.equal(cleanWhatsAppNumber(''), null)
})

test('buildWhatsAppUrl builds wa.me link with encoded message', () => {
  const url = buildWhatsAppUrl('+10000000000')
  assert.ok(url)
  assert.ok(url.startsWith('https://wa.me/10000000000?text='))
  // Arabic is the default message
  assert.equal(decodeURIComponent(url.split('?text=')[1]), ar.whatsapp.defaultMessage)
  // The English interface passes the English message
  const enUrl = buildWhatsAppUrl('+10000000000', en.whatsapp.defaultMessage)
  assert.ok(enUrl)
  assert.equal(decodeURIComponent(enUrl.split('?text=')[1]), en.whatsapp.defaultMessage)
  assert.equal(buildWhatsAppUrl('abc'), null)
  assert.equal(buildWhatsAppUrl(undefined), null)
})

test('web and import WhatsApp cleaners agree', () => {
  for (const sample of ['+1 (000) 000-0000', '0010000000000', '10000000000', '+123', 'x', '+12345678']) {
    assert.equal(cleanWhatsApp(sample), cleanWhatsAppNumber(sample), sample)
  }
})

// ---------- URLs ----------
test('safeHttpUrl and telHref', () => {
  assert.equal(safeHttpUrl('https://example.com/a'), 'https://example.com/a')
  assert.equal(safeHttpUrl('javascript:alert(1)'), null)
  assert.equal(safeHttpUrl('www.example.com'), null)
  assert.equal(safeHttpUrl(''), null)
  assert.equal(telHref('+1 (000) 000-0000'), 'tel:+10000000000')
  assert.equal(telHref('abc'), null)
  assert.equal(telHref('12'), null)
})

// ---------- normalizeExhibitors ----------
test('normalizeExhibitors keeps only valid, published, unique records', () => {
  const raw = [
    { id: 'a', name: 'N1', sector: 'S', products: ['p', 5, ' q '], isPublished: true },
    { id: 'a', name: 'dup', sector: 'S', isPublished: true },
    { id: 'b', name: 'N2', sector: 'S', isPublished: false },
    { id: 'c', name: '', sector: 'S', isPublished: true },
    { id: 'd', name: 'N4', isPublished: true },
    null,
    'text',
  ]
  const out = normalizeExhibitors(raw)
  assert.equal(out.length, 1)
  assert.deepEqual(out[0].products, ['p', 'q'])
  assert.deepEqual(out[0].services, [])
  assert.equal(out[0].whatsapp, null)
  assert.deepEqual(normalizeExhibitors({}), [])
  assert.deepEqual(normalizeExhibitors([]), [])
})

// ---------- Search ----------
const sampleList = normalizeExhibitors([
  { id: '1', name: 'شركة النور', sector: 'الصناعات الغذائية', products: ['أكياس تغليف'], services: ['صيانة'], isPublished: true },
  { id: '2', name: 'مصنع الأمل', sector: 'الصناعات الكيماوية', products: ['منظفات'], services: ['استشارات'], isPublished: true },
  { id: '3', name: 'ورشة المعادن', sector: 'الصناعات الكيماويه', products: ['مسامير'], services: ['لحام'], isPublished: true },
])
const index = buildSearchIndex(sampleList)

test('search matches name, sector, product and service', () => {
  assert.equal(filterExhibitors(index, 'النور', null).length, 1)
  assert.equal(filterExhibitors(index, 'غذائية', null).length, 1)
  assert.equal(filterExhibitors(index, 'منظفات', null).length, 1)
  assert.equal(filterExhibitors(index, 'لحام', null).length, 1)
  assert.equal(filterExhibitors(index, '', null).length, 3)
  assert.equal(filterExhibitors(index, 'غير موجود', null).length, 0)
})

test('search treats أ/إ/آ/ا, ى/ي, ة/ه as equal and ignores diacritics', () => {
  assert.equal(filterExhibitors(index, 'اكياس', null).length, 1) // أكياس
  assert.equal(filterExhibitors(index, 'امل', null).length, 1) // الأمل
  assert.equal(filterExhibitors(index, 'شركه', null).length, 1) // شركة
  assert.equal(filterExhibitors(index, 'شَرِكَة', null).length, 1)
  assert.equal(filterExhibitors(index, 'كيماوية', null).length, 2) // ة / ه spelling variants
})

test('every word must match; sector filter narrows results', () => {
  assert.equal(filterExhibitors(index, 'الصناعات منظفات', null).length, 1)
  assert.equal(filterExhibitors(index, 'الصناعات منظفات مسامير', null).length, 0)
  const sectors = getSectorOptions(sampleList)
  assert.equal(sectors.length, 2) // الكيماوية / الكيماويه merged
  const chem = findSectorByLabel(sectors, 'الصناعات الكيماويه')
  assert.ok(chem)
  assert.equal(filterExhibitors(index, '', chem.key).length, 2)
  assert.equal(findSectorByLabel(sectors, 'قطاع غير موجود'), null)
  assert.equal(findSectorByLabel(sectors, null), null)
})

// ---------- Language (STEP_05) ----------
function shape(value) {
  // Same keys at every level, and a function in one language is a function in the other.
  if (typeof value === 'function') return 'function'
  if (typeof value === 'string') return 'string'
  return Object.fromEntries(Object.keys(value).sort().map((key) => [key, shape(value[key])]))
}

test('Arabic and English have exactly the same keys', () => {
  assert.deepEqual(shape(en), shape(ar))
})

test('no empty interface text in either language', () => {
  const walk = (value, trail) => {
    if (typeof value === 'string') assert.ok(value.trim().length > 0, trail)
    else if (typeof value === 'object') for (const [key, inner] of Object.entries(value)) walk(inner, `${trail}.${key}`)
  }
  walk(ar, 'ar')
  walk(en, 'en')
})

test('language defaults to Arabic and sets the direction', () => {
  assert.equal(DEFAULT_LANG, 'ar')
  assert.equal(parseLang(null), 'ar')
  assert.equal(parseLang('fr'), 'ar')
  assert.equal(parseLang('en'), 'en')
  assert.equal(getDirection('ar'), 'rtl')
  assert.equal(getDirection('en'), 'ltr')
  assert.equal(getStrings('ar'), ar)
  assert.equal(getStrings('en'), en)
})

test('English count text and the app name', () => {
  assert.equal(en.directory.resultsCount(1), '1 company')
  assert.equal(en.directory.resultsCount(5), '5 companies')
  assert.equal(en.profile.logoAlt('Acme'), 'Acme logo')
  assert.equal(typeof APP_NAME, 'string')
  assert.ok(APP_NAME.length > 0)
})

// ---------- Home page data (STEP_05) ----------
test('summarize counts exhibitors, sectors and halls from the data', () => {
  const list = normalizeExhibitors([
    { id: '1', name: 'A', sector: 'الصناعات الكيماوية', hall: '1', isPublished: true },
    { id: '2', name: 'B', sector: 'الصناعات الكيماويه', hall: '١', isPublished: true }, // same sector and hall, other spelling
    { id: '3', name: 'C', sector: 'مواد البناء', hall: '2', isPublished: true },
    { id: '4', name: 'D', sector: 'مواد البناء', isPublished: true },
  ])
  assert.deepEqual(summarize(list), { exhibitors: 4, sectors: 2, halls: 2 })
  assert.deepEqual(summarize([]), { exhibitors: 0, sectors: 0, halls: 0 })
})

test('sectorIcon picks an icon by keyword and falls back to factory', () => {
  assert.equal(sectorIcon('الصناعات الغذائية'), 'leaf')
  assert.equal(sectorIcon('الصناعات الكيماوية'), 'flask')
  assert.equal(sectorIcon('الصناعات الكيماويه'), 'flask')
  assert.equal(sectorIcon('الصناعات المعدنية'), 'gear')
  assert.equal(sectorIcon('النسيج والملابس'), 'shirt')
  assert.equal(sectorIcon('الأثاث والخشب'), 'chair')
  assert.equal(sectorIcon('مواد البناء'), 'bricks')
  assert.equal(sectorIcon('Plastic & Rubber'), 'layers')
  assert.equal(sectorIcon('قطاع غير معروف'), 'factory')
  assert.equal(sectorIcon(''), 'factory')
})

test('getInitials: up to two letters, Arabic letters are not joined', () => {
  assert.equal(getInitials('شركة النور'), 'ش\u200cن')
  assert.equal(getInitials('Acme Steel Works'), 'AS')
  assert.equal(getInitials('نور'), 'ن')
  assert.equal(getInitials('الأمل'), 'أ') // article skipped
  assert.equal(getInitials('ال'), 'ا') // too short to be an article
  assert.equal(getInitials('  '), '')
  assert.equal(getInitials('(Beta) 3M'), 'B3')
})

test('side panel items are built from a list and the active one follows the page', () => {
  const list = normalizeExhibitors([
    { id: 'x-1', name: 'A', sector: 'الصناعات الغذائية', isPublished: true },
    { id: 'x-2', name: 'B', sector: 'مواد البناء', isPublished: true },
  ])
  const sectors = getSectorOptions(list)
  const items = buildNavItems(sectors, 'كل العارضين')
  assert.equal(items.length, 3)
  assert.deepEqual(items[0], { id: 'all', label: 'كل العارضين', icon: 'grid', to: '/' })
  assert.equal(items[1].icon === 'leaf' || items[2].icon === 'leaf', true)
  assert.equal(sectorLink('مواد البناء'), `/?sector=${encodeURIComponent('مواد البناء').replace(/%20/g, '+')}`)
  assert.equal(activeNavId('/', null, sectors, list), 'all')
  assert.equal(activeNavId('/', 'مواد البناء', sectors, list), findSectorByLabel(sectors, 'مواد البناء').key)
  assert.equal(activeNavId('/', 'قطاع وهمي', sectors, list), 'all')
  assert.equal(activeNavId('/exhibitors/x-2', null, sectors, list), findSectorByLabel(sectors, 'مواد البناء').key)
  assert.equal(activeNavId('/exhibitors/unknown', null, sectors, list), null)
  assert.equal(activeNavId('/nowhere', null, sectors, list), null)
})

test('logo geometry builds closed paths without NaN', () => {
  for (const d of [gearPath(50, 50, 24, 19.8, 8, 15, 21), sunburstPath(50, 50, 38, 49.5, 45, 24, 3.4)]) {
    assert.ok(d.startsWith('M') && d.endsWith('Z'))
    assert.ok(!d.includes('NaN'))
  }
})

// ---------- CSV import rules ----------
test('parsePublish', () => {
  assert.equal(parsePublish('yes'), 'yes')
  assert.equal(parsePublish(' نعم '), 'yes')
  assert.equal(parsePublish('NO'), 'no')
  assert.equal(parsePublish(''), 'no')
  assert.equal(parsePublish('maybe'), 'invalid')
})

test('pickDelimiter, splitList, checkHeaders', () => {
  assert.equal(pickDelimiter('id,name,sector'), ',')
  assert.equal(pickDelimiter('id;name;sector'), ';')
  assert.equal(pickDelimiter('id\tname\tsector'), '\t')
  assert.deepEqual(splitList('أ; ب؛ج ;; '), ['أ', 'ب', 'ج'])
  const h = checkHeaders(['ID', 'Name', 'sector', 'extra'])
  assert.deepEqual(h.missingRequired, ['publish'])
  assert.deepEqual(h.unknown, ['extra'])
})

const base = { id: 'x1', name: 'N', sector: 'S', publish: 'yes' }

test('processRows: unpublished rows never reach the output', () => {
  const r = processRows([{ ...base, publish: 'no', description: 'SECRET' }, { ...base, id: 'x2' }])
  assert.equal(r.exhibitors.length, 1)
  assert.equal(r.stats.unpublished, 1)
  assert.equal(JSON.stringify(r.exhibitors).includes('SECRET'), false)
})

test('processRows: required fields, id format, publish value', () => {
  const r = processRows([
    { ...base, id: '' },
    { ...base, id: 'bad id!' },
    { ...base, id: 'ok-1', name: '' },
    { ...base, id: 'ok-2', sector: '' },
    { ...base, id: 'ok-3', publish: 'maybe' },
    { ...base, id: 'fine_1' },
  ])
  assert.equal(r.exhibitors.length, 1)
  assert.equal(r.exhibitors[0].id, 'fine_1')
  assert.equal(r.errors.length, 5)
})

test('processRows: duplicate ids leave out every row with that id', () => {
  const r = processRows([{ ...base }, { ...base, name: 'Other' }, { ...base, id: 'y' }])
  assert.deepEqual(r.exhibitors.map((e) => e.id), ['y'])
  assert.equal(r.errors.length, 2)
})

test('processRows: invalid optional values are left out with a warning', () => {
  const r = processRows([
    {
      ...base,
      website: 'www.example.com',
      logo: 'javascript:alert(1)',
      phone: 'abc',
      whatsapp: '01000000000',
      products: 'أ؛ ب; ج',
      hall: ' 2 ',
    },
  ])
  const e = r.exhibitors[0]
  assert.equal(e.website, null)
  assert.equal(e.logoUrl, null)
  assert.equal(e.phone, null)
  assert.equal(e.whatsapp, null)
  assert.deepEqual(e.products, ['أ', 'ب', 'ج'])
  assert.equal(e.hall, '2')
  assert.equal(e.isPublished, true)
  assert.equal(r.warnings.length, 4)
})

test('processRows: valid whatsapp is cleaned; malformed parser rows are reported', () => {
  const r = processRows(
    [{ ...base, whatsapp: '00 1000 000 0000' }, { ...base, id: 'bad' }],
    { badRows: new Map([[1, 'wrong number of columns; row left out']]) },
  )
  assert.equal(r.exhibitors.length, 1)
  assert.equal(r.exhibitors[0].whatsapp, '+10000000000')
  assert.equal(r.errors[0].row, 3)
})

// Minimal CSV reader used only to run the shipped sample through processRows.
function readCsv(text) {
  const rows = []
  let row = []
  let cell = ''
  let quoted = false
  for (let i = 0; i < text.length; i += 1) {
    const c = text[i]
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i += 1 }
      else if (c === '"') quoted = false
      else cell += c
    } else if (c === '"') quoted = true
    else if (c === ',') { row.push(cell); cell = '' }
    else if (c === '\n') { row.push(cell.replace(/\r$/, '')); rows.push(row); row = []; cell = '' }
    else cell += c
  }
  if (cell || row.length) { row.push(cell); rows.push(row) }
  const [header, ...data] = rows
  return data.filter((r) => r.some(Boolean)).map((r) => Object.fromEntries(header.map((h, i) => [h, r[i] ?? ''])))
}

test('sample CSV: 4 published, 1 unpublished, 0 invalid, 2 warnings', () => {
  const text = fs.readFileSync(path.join(here, 'sample-exhibitors.csv'), 'utf8')
  const r = processRows(readCsv(text))
  assert.equal(r.stats.published, 4)
  assert.equal(r.stats.unpublished, 1)
  assert.equal(r.stats.invalid, 0)
  assert.equal(r.warnings.length, 2) // sample-03 whatsapp without +, sample-05 website without https
  assert.ok(r.exhibitors.every((e) => e.id.startsWith('sample-')))
  assert.equal(r.exhibitors.find((e) => e.id === 'sample-02').whatsapp, '+10000000000')
})

// ======================= STEP_05B: full English mode =======================
const SAMPLE_SECTORS = [
  ['الصناعات الغذائية', 'Food & Beverage'],
  ['الكيماويات', 'Chemicals'],
  ['البلاستيك والتغليف', 'Plastics & Packaging'],
  ['الغزل والنسيج والملابس', 'Textiles & Garments'],
  ['المعادن والهندسة', 'Metals & Engineering'],
  ['مواد البناء', 'Building Materials'],
  ['الكهرباء والإلكترونيات', 'Electrical & Electronics'],
  ['الأثاث والأخشاب', 'Furniture & Woodwork'],
  ['الآلات والمعدات', 'Machinery & Equipment'],
  ['الطاقة والمياه', 'Energy & Water'],
]

const bilingual = normalizeExhibitors([
  {
    id: 'b1', name: 'شركة النور', nameEn: 'Al Nour Co', sector: 'الصناعات الغذائية', sectorEn: 'Food & Beverage',
    description: 'وصف عربي', descriptionEn: 'English description',
    products: ['عصائر'], productsEn: ['Juices'], services: ['تعبئة'], servicesEn: ['Filling'], isPublished: true,
  },
  {
    // same Arabic sector spelled differently, no English sector of its own
    id: 'b2', name: 'مصنع الأمل', sector: 'الصناعات الغذائيه', products: ['معلبات'], services: [], isPublished: true,
  },
  {
    id: 'b3', name: 'ورشة المعادن', nameEn: 'Metals Workshop', sector: 'المعادن والهندسة', sectorEn: 'Metals & Engineering',
    products: ['مسامير'], services: ['لحام'], servicesEn: ['Welding'], isPublished: true,
  },
])

test('normalizeExhibitors keeps optional English fields and turns empty ones into null / empty lists', () => {
  const [full, plain] = bilingual
  assert.equal(full.nameEn, 'Al Nour Co')
  assert.equal(full.sectorEn, 'Food & Beverage')
  assert.deepEqual(full.productsEn, ['Juices'])
  assert.equal(plain.nameEn, null)
  assert.equal(plain.sectorEn, null)
  assert.equal(plain.descriptionEn, null)
  assert.deepEqual(plain.productsEn, [])
  assert.deepEqual(plain.servicesEn, [])
  const [tidy] = normalizeExhibitors([
    { id: 'z', name: 'N', sector: 'S', nameEn: '  ', sectorEn: ' Sec ', productsEn: [' a ', 3, ''], isPublished: true },
  ])
  assert.equal(tidy.nameEn, null)
  assert.equal(tidy.sectorEn, 'Sec')
  assert.deepEqual(tidy.productsEn, ['a'])
})

test('localize: English mode uses English values and falls back to Arabic field by field', () => {
  const [full, plain, partial] = bilingual
  assert.equal(localName(full, 'en'), 'Al Nour Co')
  assert.equal(localSector(full, 'en'), 'Food & Beverage')
  assert.equal(localDescription(full, 'en'), 'English description')
  assert.deepEqual(localProducts(full, 'en'), ['Juices'])
  // nothing in English: everything is Arabic, nothing is hidden
  assert.equal(localName(plain, 'en'), 'مصنع الأمل')
  assert.equal(localSector(plain, 'en'), 'الصناعات الغذائيه')
  assert.equal(localDescription(plain, 'en'), null)
  assert.deepEqual(localProducts(plain, 'en'), ['معلبات'])
  // partly English: products fall back, services do not
  assert.deepEqual(localProducts(partial, 'en'), ['مسامير'])
  assert.deepEqual(localServices(partial, 'en'), ['Welding'])
})

test('localize: Arabic mode never uses the English fields', () => {
  const [full, , partial] = bilingual
  assert.equal(localName(full, 'ar'), 'شركة النور')
  assert.equal(localSector(full, 'ar'), 'الصناعات الغذائية')
  assert.equal(localDescription(full, 'ar'), 'وصف عربي')
  assert.deepEqual(localProducts(full, 'ar'), ['عصائر'])
  assert.deepEqual(localServices(partial, 'ar'), ['لحام'])
})

test('search uses the text of the current language', () => {
  const en = buildSearchIndex(bilingual, 'en')
  const ar = buildSearchIndex(bilingual, 'ar')
  assert.equal(filterExhibitors(en, 'nour', null).length, 1)
  assert.equal(filterExhibitors(en, 'JUICES', null).length, 1) // Latin letters are case-insensitive
  assert.equal(filterExhibitors(en, 'welding', null).length, 1)
  // every word, any order of fields. STEP_06: b2 has no English of its own, but its sector badge
  // now shows the sector's English name, so it is found by it too (both companies of that sector).
  assert.equal(filterExhibitors(en, 'food beverage', null).length, 2)
  assert.equal(filterExhibitors(en, 'food juices', null).length, 1) // narrowed by a word only b1 has
  assert.equal(filterExhibitors(en, 'عصائر', null).length, 0) // Arabic text is replaced by English where English exists
  assert.equal(filterExhibitors(ar, 'nour', null).length, 0) // Arabic mode ignores English
  assert.equal(filterExhibitors(ar, 'عصائر', null).length, 1)
  assert.equal(filterExhibitors(ar, 'الامل', null).length, 1) // Arabic spelling rules unchanged
})

test('search in English mode still finds companies that only have Arabic (fallback text)', () => {
  const en = buildSearchIndex(bilingual, 'en')
  assert.equal(filterExhibitors(en, 'الأمل', null).length, 1)
  assert.equal(filterExhibitors(en, 'معلبات', null).length, 1)
  assert.equal(filterExhibitors(en, '', null).length, 3) // nobody is hidden
})

test('sectors: English labels come from the data, filters and links stay on the Arabic sector', () => {
  const en = getSectorOptions(bilingual, 'en')
  const ar = getSectorOptions(bilingual, 'ar')
  assert.equal(en.length, 2) // the two Arabic spellings are one sector
  assert.equal(ar.length, 2)
  assert.deepEqual(en.map((o) => o.label), ['Food & Beverage', 'Metals & Engineering'])
  // the label came from the first company that has an English sector, although b2 has none
  const food = en.find((o) => o.english === 'Food & Beverage')
  assert.equal(food.value, 'الصناعات الغذائية')
  // same keys in both languages: switching language keeps the same selection
  assert.deepEqual(en.map((o) => o.key).sort(), ar.map((o) => o.key).sort())
  const selectedKey = findSectorByLabel(ar, 'الصناعات الغذائية').key
  assert.equal(findSectorByLabel(en, food.value).key, selectedKey)
  const entries = buildSearchIndex(bilingual, 'en')
  assert.equal(filterExhibitors(entries, '', selectedKey).length, 2)
  assert.equal(filterExhibitors(buildSearchIndex(bilingual, 'ar'), '', selectedKey).length, 2)
  // Arabic mode labels are the Arabic sectors, as before
  assert.ok(ar.every((o) => o.label === o.value))
})

test('sectors without any English name show the Arabic name in English mode', () => {
  const list = normalizeExhibitors([{ id: 'q', name: 'A', sector: 'قطاع بلا إنجليزي', isPublished: true }])
  const [option] = getSectorOptions(list, 'en')
  assert.equal(option.label, 'قطاع بلا إنجليزي')
  assert.equal(option.english, null)
})

test('side panel items: English label, Arabic address, same active item in both languages', () => {
  const enItems = buildNavItems(getSectorOptions(bilingual, 'en'), 'All exhibitors')
  const arItems = buildNavItems(getSectorOptions(bilingual, 'ar'), 'كل العارضين')
  assert.deepEqual(enItems.map((i) => i.label), ['All exhibitors', 'Food & Beverage', 'Metals & Engineering'])
  assert.deepEqual(enItems.map((i) => i.to).sort(), arItems.map((i) => i.to).sort())
  for (const item of enItems.slice(1)) {
    const value = new URL(item.to, 'http://x').searchParams.get('sector')
    assert.ok(value && !/[A-Za-z]/.test(value), item.to) // the address holds the Arabic sector, not the English label
  }
  assert.equal(enItems.find((i) => i.label === 'Food & Beverage').icon, 'leaf')
  const sectorsEn = getSectorOptions(bilingual, 'en')
  const sectorsAr = getSectorOptions(bilingual, 'ar')
  assert.equal(
    activeNavId('/', 'الصناعات الغذائية', sectorsEn, bilingual),
    activeNavId('/', 'الصناعات الغذائية', sectorsAr, bilingual),
  )
  assert.equal(activeNavId('/exhibitors/b2', null, sectorsEn, bilingual), findSectorByLabel(sectorsEn, 'الصناعات الغذائية').key)
})

test('each of the ten sample sectors has a suitable icon, in Arabic and in English', () => {
  const expected = {
    'الصناعات الغذائية': 'leaf',
    'الكيماويات': 'flask',
    'البلاستيك والتغليف': 'box',
    'الغزل والنسيج والملابس': 'shirt',
    'المعادن والهندسة': 'gear',
    'مواد البناء': 'bricks',
    'الكهرباء والإلكترونيات': 'chip',
    'الأثاث والأخشاب': 'chair',
    'الآلات والمعدات': 'gear',
    'الطاقة والمياه': 'bolt',
  }
  for (const [arabic, english] of SAMPLE_SECTORS) {
    assert.equal(sectorIcon(arabic), expected[arabic], arabic)
    assert.equal(sectorIcon(english), expected[arabic], english) // English names pick the same icon
    assert.equal(sectorIconFor(arabic, english), expected[arabic], arabic)
    assert.notEqual(sectorIcon(arabic), 'factory')
  }
  // English is used only when the Arabic name gives the generic icon
  assert.equal(sectorIconFor('قطاع غير معروف', 'Food & Beverage'), 'leaf')
  assert.equal(sectorIconFor('قطاع غير معروف', null), 'factory')
})

test('fixtures: only sample sectors, English for most, at least two without any English', () => {
  const english = new Map(SAMPLE_SECTORS.map(([a, e]) => [normalizeArabic(a), e]))
  assert.equal(fixtureExhibitors.length, 13)
  for (const f of fixtureExhibitors) {
    assert.ok(english.has(normalizeArabic(f.sector)), `${f.id}: ${f.sector} is not a sample sector`)
    if (f.sectorEn) assert.equal(f.sectorEn, english.get(normalizeArabic(f.sector)), f.id)
  }
  const hasAnyEnglish = (f) => Boolean(f.nameEn || f.sectorEn || f.descriptionEn || f.productsEn?.length || f.servicesEn?.length)
  const without = fixtureExhibitors.filter((f) => !hasAnyEnglish(f))
  assert.ok(without.length >= 2, 'at least two fixtures must have no English data')
  assert.ok(fixtureExhibitors.filter(hasAnyEnglish).length > fixtureExhibitors.length / 2, 'most fixtures have English data')
  // all ten sample sectors appear, and their English names make the sector list
  const sectors = getSectorOptions(normalizeExhibitors(fixtureExhibitors), 'en')
  assert.equal(sectors.length, 10)
  assert.ok(sectors.every((o) => o.english !== null), 'every sample sector has an English name in the fixtures')
  assert.ok(sectors.every((o) => !/\p{Script=Arabic}/u.test(o.label)), 'the English sector list has no Arabic')
})

test('fixtures in English mode: Arabic only where English is missing', () => {
  const list = normalizeExhibitors(fixtureExhibitors)
  const arabic = /\p{Script=Arabic}/u
  for (const f of list) {
    const hasAll = f.nameEn && f.sectorEn && f.descriptionEn && f.productsEn.length > 0 && (f.services.length === 0 || f.servicesEn.length > 0)
    if (!hasAll) continue
    const shown = [localName(f, 'en'), localSector(f, 'en'), localDescription(f, 'en') ?? '', ...localProducts(f, 'en'), ...localServices(f, 'en')]
    assert.ok(shown.every((t) => !arabic.test(t)), `${f.id} shows Arabic in English mode`)
  }
  // the two companies without English data open and show Arabic
  const bare = list.find((f) => f.id === 'fixture-13')
  assert.equal(localName(bare, 'en'), bare.name)
  assert.equal(localSector(bare, 'en'), bare.sector)
})

test('the English WhatsApp message is unchanged by STEP_05B', () => {
  assert.equal(
    en.whatsapp.defaultMessage,
    'Hello, I found your company through the Industry Connect exhibition directory. I would like to learn more about your products and services.',
  )
})

// ---------- CSV import: English columns ----------
test('import: the English columns are listed and checkHeaders reports them apart', () => {
  assert.deepEqual(ENGLISH_COLUMNS, ['name_en', 'sector_en', 'description_en', 'products_en', 'services_en'])
  const none = checkHeaders(['id', 'name', 'sector', 'publish'])
  assert.deepEqual(none.englishPresent, [])
  assert.ok(none.missingOptional.every((c) => !c.endsWith('_en')))
  const some = checkHeaders(['id', 'name', 'sector', 'publish', 'Name_EN', 'sector_en'])
  assert.deepEqual(some.englishPresent, ['name_en', 'sector_en'])
  assert.deepEqual(some.unknown, [])
})

test('import: English values are read; products and services use the same separators', () => {
  const r = processRows([
    {
      ...base,
      name_en: ' Acme ',
      sector_en: 'Food & Beverage',
      description_en: 'About us',
      products_en: 'Juice; Water; Tea',
      services_en: 'Filling',
    },
  ])
  const e = r.exhibitors[0]
  assert.equal(e.nameEn, 'Acme')
  assert.equal(e.sectorEn, 'Food & Beverage')
  assert.equal(e.descriptionEn, 'About us')
  assert.deepEqual(e.productsEn, ['Juice', 'Water', 'Tea'])
  assert.deepEqual(e.servicesEn, ['Filling'])
  assert.equal(r.errors.length, 0)
  assert.equal(r.warnings.length, 0)
})

test('import: files with and without English columns both work; empty English cells are not errors', () => {
  const withoutColumns = processRows([{ ...base }])
  assert.equal(withoutColumns.errors.length + withoutColumns.warnings.length, 0)
  // no English key at all when there is no English text, so the output equals the old output
  assert.deepEqual(Object.keys(withoutColumns.exhibitors[0]).filter((k) => /En$/.test(k)), [])
  const emptyColumns = processRows([{ ...base, name_en: '', sector_en: ' ', description_en: '', products_en: ' ; ', services_en: '' }])
  assert.equal(emptyColumns.errors.length + emptyColumns.warnings.length, 0)
  assert.deepEqual(emptyColumns.exhibitors, withoutColumns.exhibitors)
  // the normaliser reads the result of either file
  assert.equal(normalizeExhibitors(emptyColumns.exhibitors)[0].nameEn, null)
})

test('import: unpublished rows never leak their English text', () => {
  const r = processRows([{ ...base, publish: 'no', name_en: 'SECRET-EN', description_en: 'SECRET-EN' }, { ...base, id: 'x2' }])
  assert.equal(JSON.stringify(r.exhibitors).includes('SECRET-EN'), false)
})

test('import: same Arabic sector with different sector_en is reported and the first is used', () => {
  const r = processRows([
    { ...base, id: 'a', sector: 'الصناعات الغذائية', sector_en: 'Food & Beverage' },
    { ...base, id: 'b', sector: 'الصناعات الغذائيه', sector_en: 'Food Industries' }, // other spelling, other English name
    { ...base, id: 'c', sector: 'الصناعات الغذائية', sector_en: '  food &  beverage ' }, // only case/spacing differs
    { ...base, id: 'd', sector: 'الصناعات الغذائية' }, // no English: left alone
    { ...base, id: 'e', sector: 'مواد البناء', sector_en: 'Building Materials' },
  ])
  const byId = Object.fromEntries(r.exhibitors.map((e) => [e.id, e]))
  assert.equal(byId.a.sectorEn, 'Food & Beverage')
  assert.equal(byId.b.sectorEn, 'Food & Beverage')
  assert.equal(byId.c.sectorEn, 'Food & Beverage')
  assert.equal(byId.d.sectorEn, undefined)
  assert.equal(byId.e.sectorEn, 'Building Materials')
  assert.equal(r.warnings.length, 1) // only the real difference
  assert.equal(r.warnings[0].id, 'b')
  assert.equal(r.warnings[0].row, 3)
  assert.match(r.warnings[0].message, /sector_en "Food Industries" differs from "Food & Beverage"/)
})

test('import: the first sector_en is the first non-empty one in file order', () => {
  const r = processRows([
    { ...base, id: 'a', sector: 'مواد البناء' },
    { ...base, id: 'b', sector: 'مواد البناء', sector_en: 'Building Materials' },
    { ...base, id: 'c', sector: 'مواد البناء', sector_en: 'Construction' },
  ])
  assert.deepEqual(r.exhibitors.map((e) => e.sectorEn), [undefined, 'Building Materials', 'Building Materials'])
})

test('import and web Arabic normalisers agree (importer groups sectors with it)', () => {
  for (const sample of ['الصناعات الكيماويه', 'الصناعات الكيماوية', 'الأثاث والأخشاب', 'مُحَمَّد', 'كشك ١٢', ' A  B ', 'مستشفى']) {
    assert.equal(importNormalizeArabic(sample), normalizeArabic(sample), sample)
  }
})

test('English sample CSV: 4 published, 1 unpublished, 1 spelling warning, English only where given', () => {
  const text = fs.readFileSync(path.join(here, 'sample-exhibitors-en.csv'), 'utf8')
  const r = processRows(readCsv(text))
  assert.equal(r.stats.published, 4)
  assert.equal(r.stats.unpublished, 1)
  assert.equal(r.stats.invalid, 0)
  assert.equal(r.warnings.length, 1) // sample-en-02 sector_en differs from sample-en-01
  assert.ok(r.exhibitors.every((e) => e.id.startsWith('sample-en-')))
  const second = r.exhibitors.find((e) => e.id === 'sample-en-02')
  assert.equal(second.sectorEn, 'Food & Beverage')
  assert.deepEqual(r.exhibitors.find((e) => e.id === 'sample-en-03').productsEn, ['Industrial cleaners', 'Solvents'])
  const bare = r.exhibitors.find((e) => e.id === 'sample-en-04')
  assert.equal(bare.nameEn, undefined)
  assert.equal(JSON.stringify(r.exhibitors).includes('unpublished'), false)
  // every sector of the sample has an English name from the table, and the sample sectors are the only ones used
  const known = new Map(SAMPLE_SECTORS.map(([a, e]) => [normalizeArabic(a), e]))
  for (const e of r.exhibitors) assert.ok(known.has(normalizeArabic(e.sector)), e.sector)
})

test('Arabic sample CSV uses only the sample sectors too', () => {
  const text = fs.readFileSync(path.join(here, 'sample-exhibitors.csv'), 'utf8')
  const known = new Set(SAMPLE_SECTORS.map(([a]) => normalizeArabic(a)))
  for (const e of processRows(readCsv(text)).exhibitors) assert.ok(known.has(normalizeArabic(e.sector)), e.sector)
})

// ======================= STEP_06: sector badge and demo build =======================
test('sector English map: the first company of each Arabic sector that has an English name', () => {
  const map = buildSectorEnglishMap(
    normalizeExhibitors([
      { id: '1', name: 'A', sector: 'مواد البناء', isPublished: true }, // no English: skipped
      { id: '2', name: 'B', sector: 'مواد البناء', sectorEn: 'Building Materials', isPublished: true },
      { id: '3', name: 'C', sector: 'مواد البناء', sectorEn: 'Construction', isPublished: true }, // later one is ignored
      { id: '4', name: 'D', sector: 'الصناعات الغذائيه', sectorEn: 'Food', isPublished: true }, // other spelling
      { id: '5', name: 'E', sector: 'قطاع بلا إنجليزي', isPublished: true },
    ]),
  )
  assert.equal(map.get(normalizeArabic('مواد البناء')), 'Building Materials')
  assert.equal(map.get(normalizeArabic('الصناعات الغذائية')), 'Food') // ة/ه spellings are one sector
  assert.equal(map.has(normalizeArabic('قطاع بلا إنجليزي')), false)
  assert.equal(map.size, 2)
})

test('sector badge: a company with no English data shows its sector\'s English name (same as panel and chips)', () => {
  const list = normalizeExhibitors([
    { id: '1', name: 'شركة أ', nameEn: 'Co A', sector: 'مواد البناء', sectorEn: 'Building Materials', isPublished: true },
    { id: '2', name: 'شركة ب', sector: 'مواد البناء', isPublished: true }, // nothing in English
    { id: '3', name: 'شركة ج', sector: 'قطاع بلا إنجليزي', isPublished: true },
  ])
  const map = buildSectorEnglishMap(list)
  const bare = list[1]
  assert.equal(localSector(bare, 'en', map), 'Building Materials')
  assert.equal(sectorEnglishName(bare, map), 'Building Materials')
  assert.equal(localName(bare, 'en'), 'شركة ب') // only the sector badge changes; the name still falls back
  // the chip/side panel label and the badge are the same text
  const chip = getSectorOptions(list, 'en').find((o) => o.value === 'مواد البناء')
  assert.equal(chip.label, localSector(bare, 'en', map))
  // a sector with no English name anywhere still shows Arabic (nothing to show)
  assert.equal(localSector(list[2], 'en', map), 'قطاع بلا إنجليزي')
  // without the map the old per-company behaviour is kept
  assert.equal(localSector(bare, 'en'), 'مواد البناء')
})

test('sector badge: the sector name wins over a company\'s own differing English sector', () => {
  const list = normalizeExhibitors([
    { id: '1', name: 'أ', sector: 'مواد البناء', sectorEn: 'Building Materials', isPublished: true },
    { id: '2', name: 'ب', sector: 'مواد البناء', sectorEn: 'Construction', isPublished: true },
  ])
  assert.equal(localSector(list[1], 'en', buildSectorEnglishMap(list)), 'Building Materials')
})

test('sector badge: Arabic mode is unchanged (never English)', () => {
  const list = normalizeExhibitors(fixtureExhibitors)
  const map = buildSectorEnglishMap(list)
  for (const f of list) assert.equal(localSector(f, 'ar', map), f.sector, f.id)
})

test('fixtures: in English mode every sector badge is English, including companies with no English data', () => {
  const list = normalizeExhibitors(fixtureExhibitors)
  const map = buildSectorEnglishMap(list)
  const arabic = /\p{Script=Arabic}/u
  for (const f of list) assert.ok(!arabic.test(localSector(f, 'en', map)), `${f.id}: ${localSector(f, 'en', map)}`)
  for (const id of ['fixture-06', 'fixture-13']) {
    const f = list.find((x) => x.id === id)
    assert.equal(f.sectorEn, null, `${id} has no English sector of its own`)
    assert.ok(localSector(f, 'en', map).length > 0)
  }
  assert.equal(localSector(list.find((x) => x.id === 'fixture-06'), 'en', map), 'Building Materials')
  assert.equal(localSector(list.find((x) => x.id === 'fixture-13'), 'en', map), 'Energy & Water')
})

test('search in English mode finds a company with no English data by its sector\'s English name', () => {
  const list = normalizeExhibitors(fixtureExhibitors)
  const found = filterExhibitors(buildSearchIndex(list, 'en'), 'energy', null).map((e) => e.id)
  assert.ok(found.includes('fixture-13'))
  assert.equal(filterExhibitors(buildSearchIndex(list, 'ar'), 'energy', null).length, 0) // Arabic mode ignores English
})

test('demo texts: banner and title suffix in both languages, exactly as requested', () => {
  assert.equal(DEMO_BANNER.ar, 'نسخة تجريبية ببيانات وهمية')
  assert.equal(DEMO_BANNER.en, 'Demo version with fictional data')
  assert.equal(DEMO_SUFFIX.ar, '(تجريبي)')
  assert.equal(DEMO_SUFFIX.en, '(Demo)')
  assert.equal(withDemoSuffix('Industry Connect', 'ar'), 'Industry Connect (تجريبي)')
  assert.equal(withDemoSuffix('Exhibitor directory — Industry Connect', 'en'), 'Exhibitor directory — Industry Connect (Demo)')
})

test('demo: check-dist.mjs uses the same texts as the app, and package.json builds the demo separately', () => {
  const checkDist = fs.readFileSync(path.join(here, 'check-dist.mjs'), 'utf8')
  for (const text of [DEMO_BANNER.ar, DEMO_BANNER.en, DEMO_SUFFIX.ar, DEMO_SUFFIX.en]) {
    assert.ok(checkDist.includes(`'${text}'`), `check-dist.mjs is missing ${text}`)
  }
  const pkg = JSON.parse(fs.readFileSync(path.join(here, '..', 'package.json'), 'utf8'))
  assert.match(pkg.scripts['build:demo'], /vite build --mode demo --outDir dist-demo/)
  assert.doesNotMatch(pkg.scripts.build, /demo/) // the production build is untouched
  assert.match(pkg.scripts['preview:demo'], /--outDir dist-demo/)
})
