import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  ReactNode,
} from 'react'

type ButtonVariant = 'primary' | 'secondary' | 'whatsapp'

type CommonProps = {
  variant?: ButtonVariant
  /** Prominent, full-width style (for example the WhatsApp button in a later step). */
  fullWidth?: boolean
  className?: string
  children: ReactNode
}

type ButtonAsButton = CommonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof CommonProps> & {
    href?: undefined
  }

type ButtonAsLink = CommonProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof CommonProps> & {
    href: string
  }

export type ButtonProps = ButtonAsButton | ButtonAsLink

type ButtonClassOptions = {
  variant?: ButtonVariant
  fullWidth?: boolean
  className?: string
}

/** Class names for button styling. Also usable on a router <Link> for in-app navigation. */
export function buttonClassName({
  variant = 'primary',
  fullWidth = false,
  className,
}: ButtonClassOptions = {}): string {
  return [
    'btn',
    `btn--${variant}`,
    fullWidth ? 'btn--full' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ')
}

/** Renders a <button>, or an <a> when `href` is given (external links, tel:, wa.me). */
export function Button(props: ButtonProps) {
  if (props.href !== undefined) {
    const { variant, fullWidth, className, children, ...anchorProps } = props
    return (
      <a
        {...anchorProps}
        className={buttonClassName({ variant, fullWidth, className })}
      >
        {children}
      </a>
    )
  }

  const { variant, fullWidth, className, children, ...buttonProps } = props
  return (
    <button
      type="button"
      {...buttonProps}
      className={buttonClassName({ variant, fullWidth, className })}
    >
      {children}
    </button>
  )
}
