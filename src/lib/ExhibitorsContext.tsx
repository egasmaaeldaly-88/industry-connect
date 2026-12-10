import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import type { ReactNode } from 'react'
import type { Exhibitor } from '../types/exhibitor.ts'
import { buildSectorEnglishMap } from './localize.ts'
import type { SectorEnglishMap } from './localize.ts'
import { loadExhibitors } from './loadExhibitors.ts'

type ExhibitorsState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; exhibitors: Exhibitor[]; testNotice: string | null }

/** sectorEnglish: the English name of each Arabic sector, shared by panel, chips, cards and profile. */
type ExhibitorsContextValue = ExhibitorsState & { reload: () => void; sectorEnglish: SectorEnglishMap }

const ExhibitorsContext = createContext<ExhibitorsContextValue | null>(null)

export function ExhibitorsProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ExhibitorsState>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    setState({ status: 'loading' })
    loadExhibitors()
      .then((loaded) => {
        if (!cancelled) {
          setState({
            status: 'ready',
            exhibitors: loaded.exhibitors,
            testNotice: loaded.testNotice,
          })
        }
      })
      .catch(() => {
        if (!cancelled) setState({ status: 'error' })
      })
    return () => {
      cancelled = true
    }
  }, [attempt])

  const reload = useCallback(() => setAttempt((n) => n + 1), [])
  const sectorEnglish = useMemo(
    () => buildSectorEnglishMap(state.status === 'ready' ? state.exhibitors : []),
    [state],
  )
  const value = useMemo<ExhibitorsContextValue>(
    () => ({ ...state, reload, sectorEnglish }),
    [state, reload, sectorEnglish],
  )

  return <ExhibitorsContext.Provider value={value}>{children}</ExhibitorsContext.Provider>
}

export function useExhibitors(): ExhibitorsContextValue {
  const value = useContext(ExhibitorsContext)
  if (!value) throw new Error('useExhibitors must be used inside ExhibitorsProvider')
  return value
}
