import { useState } from 'react'
import { getInitials } from '../../lib/initials.ts'
import { safeHttpUrl } from '../../lib/urls.ts'

type AvatarProps = {
  name: string
  logoUrl?: string | null
  size?: 'md' | 'lg'
  /** Text alternative for the logo. Leave empty when the company name is shown next to it. */
  alt?: string
}

/** Company logo in a circle, or the company's initials when there is no (working) logo. */
export function Avatar({ name, logoUrl, size = 'md', alt = '' }: AvatarProps) {
  const url = safeHttpUrl(logoUrl)
  const sizeClass = size === 'lg' ? 'avatar avatar--lg' : 'avatar'

  if (url) {
    // key: a different logo address starts again with a fresh "failed" state.
    return <AvatarLogo key={url} url={url} name={name} alt={alt} className={sizeClass} />
  }
  return <Initials name={name} className={sizeClass} />
}

function Initials({ name, className }: { name: string; className: string }) {
  return (
    <span className={className} aria-hidden="true">
      {getInitials(name)}
    </span>
  )
}

function AvatarLogo({
  url,
  name,
  alt,
  className,
}: {
  url: string
  name: string
  alt: string
  className: string
}) {
  const [failed, setFailed] = useState(false)
  if (failed) return <Initials name={name} className={className} />
  return (
    <span className={`${className} avatar--logo`}>
      <img
        src={url}
        alt={alt}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
      />
    </span>
  )
}
