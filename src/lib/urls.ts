/** Returns the URL only if it is a valid http(s) address; otherwise null. */
export function safeHttpUrl(value?: string | null): string | null {
  if (!value) return null
  try {
    const url = new URL(value.trim())
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.toString() : null
  } catch {
    return null
  }
}

/** Builds a tel: link from a phone number, or null if it does not look like a phone number. */
export function telHref(value?: string | null): string | null {
  if (!value) return null
  const stripped = value.trim().replace(/[^\d+]/g, '')
  const normalized = stripped.startsWith('+')
    ? `+${stripped.slice(1).replace(/\+/g, '')}`
    : stripped.replace(/\+/g, '')
  return /^\+?\d{5,20}$/.test(normalized) ? `tel:${normalized}` : null
}
