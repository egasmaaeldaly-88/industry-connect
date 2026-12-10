import { useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ExhibitorCard } from '../components/exhibitor/ExhibitorCard.tsx'
import { SearchBox } from '../components/home/SearchBox.tsx'
import { SummaryCards } from '../components/home/SummaryCards.tsx'
import { WelcomeBanner } from '../components/home/WelcomeBanner.tsx'
import { Button } from '../components/ui/Button.tsx'
import { Chip } from '../components/ui/Chip.tsx'
import { EmptyState } from '../components/ui/EmptyState.tsx'
import { ErrorState } from '../components/ui/ErrorState.tsx'
import { Icon } from '../components/ui/Icon.tsx'
import { LoadingState } from '../components/ui/LoadingState.tsx'
import { APP_NAME } from '../appInfo.ts'
import { useExhibitors } from '../lib/ExhibitorsContext.tsx'
import { useI18n } from '../lib/i18n/LanguageContext.tsx'
import {
  buildSearchIndex,
  filterExhibitors,
  findSectorByLabel,
  getSectorOptions,
} from '../lib/search.ts'
import { sectorIconFor } from '../lib/sectorIcons.ts'
import { summarize } from '../lib/summary.ts'
import { useDocumentTitle } from '../lib/useDocumentTitle.ts'
import type { Exhibitor } from '../types/exhibitor.ts'

const MAX_QUERY_LENGTH = 100

export function DirectoryPage() {
  const data = useExhibitors()
  const { strings } = useI18n()
  useDocumentTitle(`${strings.directory.title} — ${APP_NAME}`)

  if (data.status === 'loading') return <LoadingState />
  if (data.status === 'error') return <ErrorState onRetry={data.reload} />
  return <DirectoryContent exhibitors={data.exhibitors} />
}

function DirectoryContent({ exhibitors }: { exhibitors: Exhibitor[] }) {
  const { lang, strings } = useI18n()
  // Search and sector filter live in the address (?q=...&sector=...), so the Back button
  // from a profile returns to the same results. Values from the address are validated.
  const [params, setParams] = useSearchParams()
  const index = useMemo(() => buildSearchIndex(exhibitors, lang), [exhibitors, lang])
  const sectors = useMemo(() => getSectorOptions(exhibitors, lang), [exhibitors, lang])
  const summary = useMemo(() => summarize(exhibitors), [exhibitors])

  const queryFromAddress = (params.get('q') ?? '').slice(0, MAX_QUERY_LENGTH)
  // The text box keeps its own copy so fast typing never loses letters while the address updates.
  const [query, setQuery] = useState(queryFromAddress)
  const lastPushed = useRef(queryFromAddress)
  useEffect(() => {
    // Only an outside change (Back button, a sector link, "clear") replaces what is typed.
    if (queryFromAddress !== lastPushed.current) {
      lastPushed.current = queryFromAddress
      setQuery(queryFromAddress)
    }
  }, [queryFromAddress])

  if (exhibitors.length === 0) {
    return (
      <>
        <WelcomeBanner />
        <EmptyState
          title={strings.directory.emptyTitle}
          description={strings.directory.emptyDescription}
        />
      </>
    )
  }

  const activeSector = findSectorByLabel(sectors, params.get('sector'))
  const results = filterExhibitors(index, query, activeSector?.key ?? null)

  function updateParams(nextQuery: string, nextSector: string | null) {
    lastPushed.current = nextQuery
    setQuery(nextQuery)
    const next = new URLSearchParams()
    if (nextQuery) next.set('q', nextQuery)
    if (nextSector) next.set('sector', nextSector)
    setParams(next, { replace: true })
  }

  return (
    <>
      <WelcomeBanner />

      <section className="search-panel">
        <SearchBox
          value={query}
          maxLength={MAX_QUERY_LENGTH}
          label={strings.directory.searchLabel}
          placeholder={strings.directory.searchPlaceholder}
          onChange={(value) => updateParams(value, activeSector?.value ?? null)}
        />

        {/* On phones the sectors are a horizontally scrolling bar; on desktop the side panel has them. */}
        <div className="chip-bar" role="group" aria-label={strings.directory.sectorFilterLabel}>
          <Chip
            selected={activeSector === null}
            icon={<Icon name="grid" />}
            onClick={() => updateParams(query, null)}
          >
            {strings.directory.allSectors}
          </Chip>
          {sectors.map((sector) => (
            <Chip
              key={sector.key}
              selected={activeSector?.key === sector.key}
              icon={<Icon name={sectorIconFor(sector.value, sector.english)} />}
              onClick={() => updateParams(query, sector.value)}
            >
              {sector.label}
            </Chip>
          ))}
        </div>
      </section>

      <SummaryCards summary={summary} />

      <div className="results-head">
        <h2 className="results-head__title">
          {strings.directory.results}
          <span className="results-head__count">{results.length}</span>
        </h2>
        <p className="sr-only" role="status" aria-live="polite">
          {strings.directory.resultsCount(results.length)}
        </p>
      </div>

      {results.length === 0 ? (
        <EmptyState
          title={strings.directory.noResultsTitle}
          description={strings.directory.noResultsDescription}
          action={
            <Button variant="secondary" fullWidth onClick={() => updateParams('', null)}>
              {strings.directory.clearFilters}
            </Button>
          }
        />
      ) : (
        <ul className="exhibitor-list">
          {results.map((exhibitor, position) => (
            <li
              key={exhibitor.id}
              style={{ '--i': Math.min(position, 12) } as CSSProperties}
            >
              <ExhibitorCard exhibitor={exhibitor} />
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
