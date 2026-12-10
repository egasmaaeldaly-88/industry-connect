import { useId } from 'react'
import type { InputHTMLAttributes } from 'react'

type TextInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> & {
  /** Visible label (required so every input is labelled). */
  label: string
  hint?: string
  id?: string
}

export function TextInput({ label, hint, id, ...inputProps }: TextInputProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const hintId = hint ? `${inputId}-hint` : undefined

  return (
    <div className="field">
      <label className="field__label" htmlFor={inputId}>
        {label}
      </label>
      <input
        type="text"
        {...inputProps}
        id={inputId}
        className="field__input"
        aria-describedby={hintId}
      />
      {hint ? (
        <p className="field__hint" id={hintId}>
          {hint}
        </p>
      ) : null}
    </div>
  )
}
