import { useEffect, useMemo, useRef } from 'react'
import type { CSSProperties, KeyboardEvent, RefObject } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { APP_NAME } from '../../appInfo.ts'
import { useExhibitors } from '../../lib/ExhibitorsContext.tsx'
import { useI18n } from '../../lib/i18n/LanguageContext.tsx'
import { activeNavId, buildNavItems } from '../../lib/navItems.ts'
import { getSectorOptions } from '../../lib/search.ts'
import { Emblem } from '../brand/Emblem.tsx'
import { Icon } from '../ui/Icon.tsx'

type SidePanelProps = {
  /** True only while the mobile drawer is open. */
  open: boolean
  /** True on narrow screens, where the panel is a drawer. */
  isDrawer: boolean
  onClose: (restoreFocus: boolean) => void
  closeButtonRef: RefObject<HTMLButtonElement | null>
}

const FOCUSABLE = 'a[href], button:not([disabled])'

export function SidePanel({ open, isDrawer, onClose, closeButtonRef }: SidePanelProps) {
  const { lang, strings } = useI18n()
  const data = useExhibitors()
  const { pathname } = useLocation()
  const [params] = useSearchParams()
  const panelRef = useRef<HTMLElement>(null)

  const exhibitors = useMemo(() => (data.status === 'ready' ? data.exhibitors : []), [data])
  const sectors = useMemo(() => getSectorOptions(exhibitors, lang), [exhibitors, lang])
  const items = useMemo(
    () => buildNavItems(sectors, strings.nav.allExhibitors),
    [sectors, strings.nav.allExhibitors],
  )
  const activeId = activeNavId(pathname, params.get('sector'), sectors, exhibitors)
  const activeIndex = items.findIndex((item) => item.id === activeId)

  // Opening the drawer moves the keyboard focus into it.
  useEffect(() => {
    if (open) closeButtonRef.current?.focus()
  }, [open, closeButtonRef])

  // While the drawer is open, Tab stays inside it.
  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (!open || event.key !== 'Tab' || !panelRef.current) return
    const focusable = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE))
    if (focusable.length === 0) return
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  const navStyle = { '--active-index': Math.max(activeIndex, 0) } as CSSProperties

  return (
    <aside
      ref={panelRef}
      id="side-panel"
      className={open ? 'side-panel is-open' : 'side-panel'}
      aria-label={strings.nav.label}
      role={open && isDrawer ? 'dialog' : undefined}
      aria-modal={open && isDrawer ? true : undefined}
      onKeyDown={handleKeyDown}
    >
      <button
        ref={closeButtonRef}
        type="button"
        className="icon-button side-panel__close"
        aria-label={strings.a11y.closeMenu}
        onClick={() => onClose(true)}
      >
        <Icon name="close" />
      </button>

      <div className="side-panel__brand">
        <Link to="/" className="side-panel__logo-link" aria-label={APP_NAME} onClick={() => onClose(false)}>
          <Emblem className="side-panel__emblem" />
        </Link>
        <p className="side-panel__name" dir="ltr">
          {APP_NAME}
        </p>
        <p className="side-panel__tagline">{strings.nav.tagline}</p>
      </div>

      <nav className="side-nav" aria-label={strings.nav.label} style={navStyle}>
        <span
          className={activeIndex < 0 ? 'side-nav__indicator is-hidden' : 'side-nav__indicator'}
          aria-hidden="true"
        />
        <ul className="side-nav__list">
          {items.map((item) => (
            <li key={item.id}>
              <Link
                to={item.to}
                className="side-nav__link"
                title={item.label}
                aria-current={item.id === activeId ? 'page' : undefined}
                onClick={() => {
                  window.scrollTo({ top: 0 })
                  onClose(false)
                }}
              >
                <Icon name={item.icon} />
                <span className="side-nav__label" dir="auto">
                  {item.label}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  )
}
