import type { Ref } from 'react'

interface Props {
  value: string
  label: string
  placeholder: string
  onChange: (value: string) => void
  ref?: Ref<HTMLInputElement>
}

export function SearchField({ value, label, placeholder, onChange, ref }: Props) {
  return (
    <div className="search">
      <label>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" />
        </svg>
        <input
          ref={ref}
          type="search"
          value={value}
          placeholder={placeholder}
          aria-label={label}
          autoComplete="off"
          enterKeyHint="search"
          onChange={(event) => onChange(event.target.value)}
        />
      </label>
      {value && (
        <button
          type="button"
          className="search-clear"
          aria-label="Limpiar búsqueda"
          onClick={(event) => {
            event.currentTarget.parentElement?.querySelector('input')?.focus()
            onChange('')
          }}
        >
          <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden>
            <path d="M2 2l12 12M14 2L2 14" />
          </svg>
        </button>
      )}
    </div>
  )
}
