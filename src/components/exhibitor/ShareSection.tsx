import { useMemo, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { useI18n } from '../../lib/i18n/LanguageContext.tsx'
import { Button } from '../ui/Button.tsx'
import { Card } from '../ui/Card.tsx'
import { Icon } from '../ui/Icon.tsx'
import { TextInput } from '../ui/TextInput.tsx'

type ShareSectionProps = {
  exhibitorId: string
  exhibitorName: string
}

type CopyStatus = 'idle' | 'copied' | 'failed'

export function ShareSection({ exhibitorId, exhibitorName }: ShareSectionProps) {
  const { strings } = useI18n()
  const [copyStatus, setCopyStatus] = useState<CopyStatus>('idle')

  // Public address of this profile, built from the current site address.
  const profileUrl = useMemo(
    () =>
      new URL(`/exhibitors/${encodeURIComponent(exhibitorId)}`, window.location.origin).toString(),
    [exhibitorId],
  )

  async function handleShare() {
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: exhibitorName, url: profileUrl })
        return
      } catch (error) {
        // The visitor closed the share sheet: nothing more to do.
        if (error instanceof DOMException && error.name === 'AbortError') return
      }
    }

    // Fallback: copy the link.
    try {
      await navigator.clipboard.writeText(profileUrl)
      setCopyStatus('copied')
    } catch {
      setCopyStatus('failed')
    }
  }

  return (
    <Card as="section" className="share">
      <h2 className="profile-section__title">{strings.share.title}</h2>

      <Button variant="secondary" fullWidth onClick={handleShare}>
        <Icon name="share" />
        {strings.share.button}
      </Button>

      <div role="status" aria-live="polite" className="share__status">
        {copyStatus === 'copied' ? <p>{strings.share.copied}</p> : null}
      </div>

      {copyStatus === 'failed' ? (
        <div className="share__manual">
          <p>{strings.share.copyFailed}</p>
          <TextInput
            label={strings.share.copyFieldLabel}
            value={profileUrl}
            readOnly
            dir="ltr"
            onFocus={(event) => event.currentTarget.select()}
          />
        </div>
      ) : null}

      <div className="qr">
        <div className="qr__code" role="img" aria-label={strings.share.qrLabel}>
          <QRCodeSVG value={profileUrl} size={176} level="M" bgColor="#ffffff" fgColor="#000000" />
        </div>
        <p className="qr__help">{strings.share.qrHelp}</p>
      </div>
    </Card>
  )
}
