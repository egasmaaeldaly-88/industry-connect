import { useCallback, useEffect, useRef, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useExhibitors } from '../../lib/ExhibitorsContext.tsx'
import { useI18n } from '../../lib/i18n/LanguageContext.tsx'
import { IS_DEMO } from '../../lib/runtimeMode.ts'
import { useMediaQuery } from '../../lib/useMediaQuery.ts'
import { DemoBanner } from './DemoBanner.tsx'
import { Footer } from './Footer.tsx'
import { Header } from './Header.tsx'
import { SidePanel } from './SidePanel.tsx'

// Below this width the side panel is a drawer opened from the header (matches the CSS breakpoint).
const DRAWER_QUERY = '(max-width: 1023.98px)'

export function AppShell() {
  const { strings } = useI18n()
  const data = useExhibitors()
  const location = useLocation()
  const isDrawer = useMediaQuery(DRAWER_QUERY)
  const [drawerRequested, setDrawerRequested] = useState(false)
  const drawerOpen = drawerRequested && isDrawer
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const testNotice = data.status === 'ready' && data.testNotice ? strings.states.testMode : null

  const closeDrawer = useCallback((restoreFocus: boolean) => {
    setDrawerRequested(false)
    if (restoreFocus) menuButtonRef.current?.focus()
  }, [])

  // Closes the drawer on navigation and when the window becomes wide.
  useEffect(() => {
    setDrawerRequested(false)
  }, [location.pathname, location.search, isDrawer])

  // Escape closes the drawer; the page behind it does not scroll while it is open.
  useEffect(() => {
    if (!drawerOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeDrawer(true)
      }
    }
    document.addEventListener('keydown', onKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [drawerOpen, closeDrawer])

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        {strings.a11y.skipToContent}
      </a>

      <SidePanel
        open={drawerOpen}
        isDrawer={isDrawer}
        onClose={closeDrawer}
        closeButtonRef={closeButtonRef}
      />
      {drawerOpen ? (
        <div className="drawer-backdrop" aria-hidden="true" onClick={() => closeDrawer(true)} />
      ) : null}

      <div className="app-shell__content">
        <Header
          drawerOpen={drawerOpen}
          onMenuClick={() => setDrawerRequested(true)}
          menuButtonRef={menuButtonRef}
        />
        {IS_DEMO ? <DemoBanner /> : null}
        {testNotice ? (
          <div className="test-banner" role="note">
            {testNotice}
          </div>
        ) : null}
        <main id="main-content" className="app-shell__main" tabIndex={-1}>
          <div className="container">
            <Outlet />
          </div>
        </main>
        <Footer />
      </div>
    </div>
  )
}
