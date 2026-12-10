// Decorative background for the profile header: a dot grid and a few gold rings.
export function ProfilePattern() {
  return (
    <svg className="pattern" aria-hidden="true" focusable="false">
      <defs>
        <pattern id="ic-pattern-dots" width="22" height="22" patternUnits="userSpaceOnUse">
          <circle className="pattern__dot" cx="3" cy="3" r="1.6" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#ic-pattern-dots)" />
      <circle className="pattern__ring" cx="0%" cy="0%" r="70" />
      <circle className="pattern__ring" cx="0%" cy="0%" r="104" />
      <circle className="pattern__ring" cx="100%" cy="100%" r="80" />
      <circle className="pattern__ring" cx="100%" cy="100%" r="118" />
    </svg>
  )
}
