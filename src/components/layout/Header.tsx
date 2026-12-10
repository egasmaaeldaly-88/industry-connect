import type { RefObject } from 'react'
import { Link } from 'react-router-dom'
import { APP_NAME } from '../../appInfo.ts'
import { useI18n } from '../../lib/i18n/LanguageContext.tsx'
import { Emblem } from '../brand/Emblem.tsx'
import { Icon } from '../ui/Icon.tsx'
import { LanguageToggle } from './LanguageToggle.tsx'

type HeaderProps = {
  drawerOpen: boolean
  onMenuClick: () => void
  menuButtonRef: RefObject<HTMLButtonElement | null>
}

export function Header({ drawerOpen, onMenuClick, menuButtonRef }: HeaderProps) {
  const { strings } = useI18n()
  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <button
          ref={menuButtonRef}
          type="button"
          className="icon-button menu-button"
          aria-label={strings.a11y.openMenu}
          aria-expanded={drawerOpen}
          aria-controls="side-panel"
          onClick={onMenuClick}
        >
          <Icon name="menu" />
        </button>
        <Link to="/" className="site-header__brand" dir="ltr" aria-label={APP_NAME}>
          <Emblem />
          <span>{APP_NAME}</span>
        </Link>
        <LanguageToggle />
      </div>
    </header>
  )
}
