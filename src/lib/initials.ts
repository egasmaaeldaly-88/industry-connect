const LETTER_OR_DIGIT = /[\p{L}\p{N}]/u
const ARABIC_SCRIPT = /\p{Script=Arabic}/u
// The Arabic article "ال" (the) is skipped, so "النور" gives "ن" and not "ا".
const ARABIC_ARTICLE = /^ال(?=\p{L}{2})/u

/**
 * Up to two initials from a company name, shown when there is no logo.
 * The Arabic article "ال" is skipped. Arabic initials are separated by a zero-width non-joiner so they do not connect into one word.
 */
export function getInitials(name: string): string {
  const letters = name
    .trim()
    .split(/\s+/)
    .map((word) => Array.from(word.replace(ARABIC_ARTICLE, '')).find((char) => LETTER_OR_DIGIT.test(char)) ?? '')
    .filter(Boolean)
    .slice(0, 2)
    .map((letter) => letter.toUpperCase())
  const separator = letters.some((letter) => ARABIC_SCRIPT.test(letter)) ? '\u200c' : ''
  return letters.join(separator)
}
