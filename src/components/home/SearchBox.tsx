import { useId } from 'react'
import { Icon } from '../ui/Icon.tsx'

type SearchBoxProps = {
  value: string
  onChange: (value: string) => void
  label: string
  placeholder: string
  maxLength: number
}

/** Large rounded (pill) search field with a magnifier icon and a screen-reader label. */
export function SearchBox({ value, onChange, label, placeholder, maxLength }: SearchBoxProps) {
  const id = useId()
  return (
    <div className="search-box" role="search">
      <label className="sr-only" htmlFor={id}>
        {label}
      </label>
      <Icon name="search" className="search-box__icon" />
      <input
        id={id}
        className="search-box__input"
        type="search"
        placeholder={placeholder}
        value={value}
        maxLength={maxLength}
        autoComplete="off"
        enterKeyHint="search"
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') event.currentTarget.blur()
        }}
      />
    </div>
  )
}
