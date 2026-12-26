import { useId } from 'react'
import { findAuthor } from '../lib/authors'
import { shortTitle } from '../lib/goodreads'
import { positiveInt, type BookDetailsFormValue } from './bookDetails'
import { CoverPicker } from './CoverPicker'

interface Props {
  value: BookDetailsFormValue
  authors: string[]
  showProgress?: boolean
  onChange: (changes: Partial<BookDetailsFormValue>) => void
  onError: (message: string | null) => void
}

export function BookDetailsFields({ value, authors, showProgress = true, onChange, onError }: Props) {
  const authorsId = useId()
  const groupedWith = findAuthor(value.author, authors)

  return (
    <>
      <div className="add-form-book">
        <CoverPicker book={{ ...value, shortTitle: shortTitle(value.title) }} size="card" onChange={(cover) => onChange({ cover })} onError={onError} />
        <div className="add-form-fields">
          <label className="field">
            <span>Título</span>
            <input required value={value.title} onChange={(event) => onChange({ title: event.target.value })} />
          </label>
          <label className="field">
            <span>Autor</span>
            <input
              value={value.author}
              list={authorsId}
              placeholder="Autor desconocido"
              autoComplete="off"
              onChange={(event) => onChange({ author: event.target.value })}
            />
            <datalist id={authorsId}>
              {authors.map((name) => (
                <option key={name} value={name} />
              ))}
            </datalist>
            {groupedWith && groupedWith !== value.author.trim() && <span className="field-hint">Se agrupará con {groupedWith}</span>}
          </label>
        </div>
      </div>
      <div className="field-row">
        <label className="field">
          <span>Páginas</span>
          <input type="number" inputMode="numeric" min={1} value={value.pages} onChange={(event) => onChange({ pages: event.target.value })} />
        </label>
        {showProgress && (
          <label className="field">
            <span>Página actual</span>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              max={positiveInt(value.pages) ?? undefined}
              placeholder="0"
              className="field-input--value"
              value={value.currentPage}
              onChange={(event) => onChange({ currentPage: event.target.value })}
            />
          </label>
        )}
      </div>
    </>
  )
}
