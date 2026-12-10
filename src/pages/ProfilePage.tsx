import type { ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ProfilePattern } from '../components/brand/ProfilePattern.tsx'
import { ShareSection } from '../components/exhibitor/ShareSection.tsx'
import { Avatar } from '../components/ui/Avatar.tsx'
import { Button, buttonClassName } from '../components/ui/Button.tsx'
import { Card } from '../components/ui/Card.tsx'
import { EmptyState } from '../components/ui/EmptyState.tsx'
import { ErrorState } from '../components/ui/ErrorState.tsx'
import { Icon } from '../components/ui/Icon.tsx'
import { LoadingState } from '../components/ui/LoadingState.tsx'
import { APP_NAME } from '../appInfo.ts'
import { useExhibitors } from '../lib/ExhibitorsContext.tsx'
import { useI18n } from '../lib/i18n/LanguageContext.tsx'
import {
  localDescription,
  localName,
  localProducts,
  localSector,
  localServices,
  sectorEnglishName,
} from '../lib/localize.ts'
import { sectorIconFor } from '../lib/sectorIcons.ts'
import { safeHttpUrl, telHref } from '../lib/urls.ts'
import { useDocumentTitle } from '../lib/useDocumentTitle.ts'
import { buildWhatsAppUrl } from '../lib/whatsapp.ts'
import type { Exhibitor } from '../types/exhibitor.ts'

export function ProfilePage() {
  const { id } = useParams<{ id: string }>()
  const data = useExhibitors()
  const { lang, strings } = useI18n()

  const exhibitor =
    data.status === 'ready' && id
      ? (data.exhibitors.find((item) => item.id === id) ?? null)
      : null

  useDocumentTitle(exhibitor ? `${localName(exhibitor, lang)} — ${APP_NAME}` : APP_NAME)

  if (data.status === 'loading') return <LoadingState />
  if (data.status === 'error') return <ErrorState onRetry={data.reload} />

  if (!exhibitor) {
    return (
      <EmptyState
        title={strings.profile.notFoundTitle}
        description={strings.profile.notFoundDescription}
        action={
          <Link to="/" className={buttonClassName({ variant: 'primary', fullWidth: true })}>
            {strings.profile.backToDirectory}
          </Link>
        }
      />
    )
  }

  return <ProfileContent exhibitor={exhibitor} />
}

function Section({
  title,
  className,
  children,
}: {
  title: string
  className?: string
  children: ReactNode
}) {
  return (
    <Card as="section" className={['profile-card', className ?? ''].filter(Boolean).join(' ')}>
      <h2 className="profile-section__title">{title}</h2>
      {children}
    </Card>
  )
}

function ProfileContent({ exhibitor }: { exhibitor: Exhibitor }) {
  const { lang, strings } = useI18n()
  const { sectorEnglish } = useExhibitors()
  const name = localName(exhibitor, lang)
  const sector = localSector(exhibitor, lang, sectorEnglish)
  const description = localDescription(exhibitor, lang)
  const products = localProducts(exhibitor, lang)
  const services = localServices(exhibitor, lang)

  // Every link is validated here; missing or invalid values are simply not shown.
  const whatsappUrl = buildWhatsAppUrl(exhibitor.whatsapp, strings.whatsapp.defaultMessage)
  const websiteUrl = safeHttpUrl(exhibitor.website)
  const phoneLink = telHref(exhibitor.phone)

  const hasLocation = Boolean(exhibitor.hall || exhibitor.booth)
  const hasMoreLinks = Boolean(websiteUrl || phoneLink)
  const hasContact = Boolean(whatsappUrl || hasMoreLinks)
  const hasAnyDetail =
    hasLocation ||
    Boolean(description) ||
    products.length > 0 ||
    services.length > 0 ||
    hasContact

  return (
    <article className="profile">
      <Link to="/" className="profile__back">
        <Icon name="arrow" flip />
        {strings.profile.backToDirectory}
      </Link>

      <header className="profile-hero">
        <ProfilePattern />
        <Avatar
          name={name}
          logoUrl={exhibitor.logoUrl}
          size="lg"
          alt={strings.profile.logoAlt(name)}
        />
        <h1 className="profile-hero__name" dir="auto">{name}</h1>
        <div className="profile-hero__badges">
          <span className="badge">
            <Icon name={sectorIconFor(exhibitor.sector, sectorEnglishName(exhibitor, sectorEnglish))} />
            <bdi>{sector}</bdi>
          </span>
        </div>
      </header>

      {hasContact ? (
        <Card as="section" className="profile-contact" aria-label={strings.profile.contactTitle}>
          {whatsappUrl ? (
            <Button
              variant="whatsapp"
              fullWidth
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Icon name="chat" />
              {strings.profile.whatsapp}
            </Button>
          ) : null}
          {hasMoreLinks ? (
            <div className="profile__links">
              {websiteUrl ? (
                <Button
                  variant="secondary"
                  fullWidth
                  href={websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Icon name="globe" />
                  {strings.profile.website}
                </Button>
              ) : null}
              {phoneLink ? (
                <Button variant="secondary" fullWidth href={phoneLink}>
                  <Icon name="phone" />
                  <span>
                    {strings.profile.phone}: <bdi dir="ltr">{exhibitor.phone}</bdi>
                  </span>
                </Button>
              ) : null}
            </div>
          ) : null}
        </Card>
      ) : null}

      <div className="profile__grid">
        {description ? (
          <Section title={strings.profile.aboutTitle} className="profile-card--wide">
            <p className="profile__description" dir="auto">{description}</p>
          </Section>
        ) : null}

        {hasLocation ? (
          <Section title={strings.profile.locationTitle} className="profile-location">
            <dl className="profile-location__list">
              {exhibitor.hall ? (
                <div>
                  <dt>{strings.exhibitor.hall}</dt>
                  <dd dir="auto">{exhibitor.hall}</dd>
                </div>
              ) : null}
              {exhibitor.booth ? (
                <div>
                  <dt>{strings.exhibitor.booth}</dt>
                  <dd dir="auto">{exhibitor.booth}</dd>
                </div>
              ) : null}
            </dl>
          </Section>
        ) : null}

        {products.length > 0 ? (
          <Section title={strings.profile.productsTitle}>
            <ul className="detail-list">
              {products.map((product, position) => (
                <li key={`${position}-${product}`} dir="auto">{product}</li>
              ))}
            </ul>
          </Section>
        ) : null}

        {services.length > 0 ? (
          <Section title={strings.profile.servicesTitle}>
            <ul className="detail-list">
              {services.map((service, position) => (
                <li key={`${position}-${service}`} dir="auto">{service}</li>
              ))}
            </ul>
          </Section>
        ) : null}

        {!hasAnyDetail ? (
          <p className="state__text profile-card--wide">{strings.profile.noDetails}</p>
        ) : null}

        <div className="profile-card--wide">
          <ShareSection exhibitorId={exhibitor.id} exhibitorName={name} />
        </div>
      </div>
    </article>
  )
}
