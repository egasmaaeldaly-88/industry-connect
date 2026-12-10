import type { ReactNode } from 'react'

type ChipProps = {
  children: ReactNode
  /** When provided, the chip is a toggle button; otherwise it is a static label. */
  onClick?: () => void
  selected?: boolean
  /** Optional icon shown before the label. */
  icon?: ReactNode
}

export function Chip({ children, onClick, selected = false, icon }: ChipProps) {
  const className = selected ? 'chip chip--selected' : 'chip'
  const content = (
    <>
      {icon}
      <span dir="auto">{children}</span>
    </>
  )

  if (onClick) {
    return (
      <button type="button" className={className} aria-pressed={selected} onClick={onClick}>
        {content}
      </button>
    )
  }

  return <span className={className}>{content}</span>
}
