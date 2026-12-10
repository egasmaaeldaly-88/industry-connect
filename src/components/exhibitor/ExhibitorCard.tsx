import { Link } from 'react-router-dom'
import { useI18n } from '../../lib/i18n/LanguageContext.tsx'
import { useExhibitors } from '../../lib/ExhibitorsContext.tsx'
import { localName, localSector, sectorEnglishName } from '../../lib/localize.ts'
import { sectorIconFor } from '../../lib/sectorIcons.ts'
import type { Exhibitor } from '../../types/exhibitor.ts'
import { Avatar } from '../ui/Avatar.tsx'
import { Card } from '../ui/Card.tsx'
import { Icon } from '../ui/Icon.tsx'

type ExhibitorCardProps = {
  exhibitor: Exhibitor
}

export function ExhibitorCard({ exhibitor }: ExhibitorCardProps) {
  const { lang, strings } = useI18n()
  const { sectorEnglish } = useExhibitors()
  const name = localName(exhibitor, lang)
  const sector = localSector(exhibitor, lang, sectorEnglish)

  return (
    <Link to={`/exhibitors/${encodeURIComponent(exhibitor.id)}`} className="exhibitor-link">
      <Card as="article" className="exhibitor-card">
        <div className="exhibitor-card__top">
          <Avatar name={name} logoUrl={exhibitor.logoUrl} />
          <div className="exhibitor-card__heading">
            <h2 className="exhibitor-card__name" dir="auto">{name}</h2>
            <p className="exhibitor-card__sector">
              <Icon name={sectorIconFor(exhibitor.sector, sectorEnglishName(exhibitor, sectorEnglish))} />
              <bdi>{sector}</bdi>
            </p>
          </div>
        </div>

        {exhibitor.hall || exhibitor.booth ? (
          <div className="exhibitor-card__badges">
            {exhibitor.hall ? (
              <span className="badge">
                <Icon name="hall" />
                {strings.exhibitor.hall}: <bdi>{exhibitor.hall}</bdi>
              </span>
            ) : null}
            {exhibitor.booth ? (
              <span className="badge">
                <Icon name="booth" />
                {strings.exhibitor.booth}: <bdi>{exhibitor.booth}</bdi>
              </span>
            ) : null}
          </div>
        ) : null}

        {/* Looks like a button; the whole card is the link, so this is not a second control. */}
        <span className="btn btn--primary exhibitor-card__cta">{strings.exhibitor.viewProfile}</span>
      </Card>
    </Link>
  )
}
