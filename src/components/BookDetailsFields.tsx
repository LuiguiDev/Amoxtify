import { useId, useState, type ComponentProps } from 'react'
import { findAuthor } from '../lib/authors'
import { countLabel, formatNumber } from '../lib/format'
import { shortTitle } from '../lib/goodreads'
import { parseIsbn, positiveInt, type BookDetailsFormValue } from './bookDetails'
import { CoverPicker } from './CoverPicker'
import { PencilIcon } from './PencilIcon'
import { PlusIcon } from './PlusIcon'

interface RowProps extends Omit<ComponentProps<'input'>, 'value' | 'onChange'> {
  label: string
  value: string
  hint?: string
  /** Keeps the form from being saved, shown by the browser next to the field. */
  error?: string
  onChange: (value: string) => void
}

function EditableRow({ label, value, hint, error = '', onChange, ...input }: RowProps) {
  return (
    <label className="panel-row">
      <span>{label}</span>
      <input
        ref={(element) => {
          element?.setCustomValidity(error)
        }}
        placeholder="Añadir"
        autoComplete="off"
        {...input}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {value || input.placeholder ? <PencilIcon /> : <PlusIcon />}
      {hint && <span className="field-hint">{hint}</span>}
    </label>
  )
}

function NumberRow({ value, onChange, ...row }: RowProps) {
  const [editing, setEditing] = useState(false)
  const number = positiveInt(value)

  return (
    <EditableRow
      {...row}
      inputMode="numeric"
      value={number && !editing ? formatNumber(number) : value}
      onFocus={() => setEditing(true)}
      onBlur={() => setEditing(false)}
      onChange={(text) => onChange(text.replace(/\D/g, ''))}
    />
  )
}

interface Props {
  value: BookDetailsFormValue
  authors: string[]
  /** Level of the book title: `h1` when the screen has no other title. */
  heading?: 'h1' | 'h2'
  showProgress?: boolean
  onChange: (changes: Partial<BookDetailsFormValue>) => void
  onError: (message: string | null) => void
}

export function BookDetailsFields({ value, authors, heading: Heading = 'h1', showProgress = true, onChange, onError }: Props) {
  const id = useId()
  const untitled = !value.title.trim()
  const [open, setOpen] = useState(untitled)
  const groupedWith = findAuthor(value.author, authors)
  const pages = positiveInt(value.pages)
  const tooFar = pages !== null && (positiveInt(value.currentPage) ?? 0) > pages

  return (
    <div className="edition">
      <CoverPicker book={{ ...value, shortTitle: shortTitle(value.title) }} onChange={(cover) => onChange({ cover })} onError={onError}>
        <Heading className="book-title clamp">{untitled ? 'Sin título' : shortTitle(value.title)}</Heading>
        <p className="edition-author">{value.author.trim() || 'Autor desconocido'}</p>
      </CoverPicker>

      <div className="glass edition-panel">
        <NumberRow label="Páginas" value={value.pages} onChange={(text) => onChange({ pages: text })} />
        {showProgress && (
          <NumberRow
            label="Voy en la página"
            placeholder="0"
            value={value.currentPage}
            error={tooFar ? `El libro tiene ${countLabel(pages, 'página', 'páginas')}.` : ''}
            onChange={(currentPage) => onChange({ currentPage })}
          />
        )}
        <button type="button" className="panel-row" aria-expanded={open} aria-controls={`${id}-more`} disabled={untitled} onClick={() => setOpen(!open)}>
          <span>Más datos</span>
          <span className="panel-row-summary">{!open && 'Título, autor, ISBN'}</span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M6 9l6 6 6-6" />
          </svg>
        </button>
        <div id={`${id}-more`} hidden={!open}>
          <EditableRow label="Título" required value={value.title} onChange={(title) => onChange({ title })} />
          <EditableRow
            label="Autor"
            list={`${id}-authors`}
            value={value.author}
            hint={groupedWith && groupedWith !== value.author.trim() ? `Se agrupará con ${groupedWith}` : undefined}
            onChange={(author) => onChange({ author })}
          />
          <datalist id={`${id}-authors`}>
            {authors.map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>
          <EditableRow
            label="ISBN"
            value={value.isbnText}
            error={value.isbnText.trim() && !value.isbn && !value.isbn13 ? 'El ISBN tiene 10 o 13 dígitos.' : ''}
            onInvalid={() => setOpen(true)}
            onChange={(isbnText) => onChange({ isbnText, ...parseIsbn(isbnText) })}
          />
        </div>
      </div>
    </div>
  )
}
