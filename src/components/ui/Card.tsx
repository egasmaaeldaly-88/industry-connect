import type { ReactNode } from 'react'

type CardProps = {
  as?: 'div' | 'article' | 'section'
  className?: string
  'aria-label'?: string
  children: ReactNode
}

export function Card({ as: Tag = 'div', className, 'aria-label': ariaLabel, children }: CardProps) {
  return (
    <Tag className={['card', className ?? ''].filter(Boolean).join(' ')} aria-label={ariaLabel}>
      {children}
    </Tag>
  )
}
