import { ar } from './i18n/ar.ts'

// International format: "+", country code, number: 8 to 15 digits in total.
const WHATSAPP_PATTERN = /^\+\d{8,15}$/

/**
 * Cleans an approved WhatsApp number as defined in TECHNICAL_CONTRACT.md:
 * removes spaces, dashes and brackets, turns a leading "00" into "+".
 * Never guesses a country code: anything else invalid returns null.
 */
export function cleanWhatsAppNumber(raw?: string | null): string | null {
  if (!raw) return null
  let value = raw.trim().replace(/[\s\-()[\]]/g, '')
  if (value.startsWith('00')) value = `+${value.slice(2)}`
  return WHATSAPP_PATTERN.test(value) ? value : null
}

/**
 * https://wa.me/<digits>?text=<encoded message>, or null when there is no valid number.
 * Pass the message of the current interface language; Arabic is the default.
 */
export function buildWhatsAppUrl(
  raw?: string | null,
  message: string = ar.whatsapp.defaultMessage,
): string | null {
  const number = cleanWhatsAppNumber(raw)
  if (!number) return null
  return `https://wa.me/${number.slice(1)}?text=${encodeURIComponent(message)}`
}
