// Marks removed before comparing: Arabic diacritics (tashkeel), Quranic marks, tatweel.
const MARKS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g

/**
 * Normalises text for searching:
 * - أ إ آ ٱ -> ا, ى -> ي, ة -> ه
 * - removes diacritics and tatweel
 * - Arabic-Indic / Persian digits -> 0-9
 * - lower-cases Latin letters and collapses whitespace
 */
export function normalizeArabic(input: string): string {
  return input
    .normalize('NFKC')
    .toLowerCase()
    .replace(MARKS, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/\s+/g, ' ')
    .trim()
}
