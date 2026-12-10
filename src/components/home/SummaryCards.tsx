import { useI18n } from '../../lib/i18n/LanguageContext.tsx'
import type { Summary } from '../../lib/summary.ts'
import { Icon } from '../ui/Icon.tsx'

/** Exhibitors, sectors and halls, calculated from the data. A card with a zero count is not shown. */
export function SummaryCards({ summary }: { summary: Summary }) {
  const { strings } = useI18n()
  const cards = [
    { id: 'exhibitors', icon: 'store', value: summary.exhibitors, label: strings.summary.exhibitors },
    { id: 'sectors', icon: 'grid', value: summary.sectors, label: strings.summary.sectors },
    { id: 'halls', icon: 'hall', value: summary.halls, label: strings.summary.halls },
  ] as const

  return (
    <ul className="summary" aria-label={strings.summary.label}>
      {cards
        .filter((card) => card.value > 0)
        .map((card) => (
          <li key={card.id} className="summary__card">
            <span className="summary__icon">
              <Icon name={card.icon} />
            </span>
            <span className="summary__body">
              <strong className="summary__value">{card.value}</strong>
              <span className="summary__label">{card.label}</span>
            </span>
          </li>
        ))}
    </ul>
  )
}
