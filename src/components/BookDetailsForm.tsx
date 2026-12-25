import { useId, useState, type FormEvent, type ReactNode } from 'react'
import { findAuthor } from '../lib/authors'
import { shortTitle } from '../lib/goodreads'
import { clampPage } from '../lib/library'
import { saveErrorMessage } from '../lib/storage'
import { positiveInt, type BookDetailsFormValue, type BookDetailsSubmission } from './bookDetails'
import { CoverPicker } from './CoverPicker'

interface Props {
  initialValue: BookDetailsFormValue
  authors: string[]
  cancelLabel: string
  submitLabel: string
  showProgress?: boolean
  children?: ReactNode
  onCancel: () => void
  onSubmit: (submission: BookDetailsSubmission) => void
}

export function BookDetailsForm({ initialValue, authors, cancelLabel, submitLabel, showProgress = true, children, onCancel, onSubmit }: Props) {
  const authorsId = useId()
  const [form, setForm] = useState(initialValue)
  const [error, setError] = useState<string | null>(null)
  const groupedWith = findAuthor(form.author, authors)

  const update = (changes: Partial<BookDetailsFormValue>) => setForm((current) => ({ ...current, ...changes }))

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!form.title.trim()) return
    const pages = positiveInt(form.pages)
    const author = (findAuthor(form.author, authors) ?? form.author).trim() || 'Autor desconocido'
    try {
      onSubmit({
        draft: {
          id: form.id,
          title: form.title.trim(),
          author,
          isbn: form.isbn,
          isbn13: form.isbn13,
          coverId: form.coverId,
          pages,
        },
        currentPage: clampPage(positiveInt(form.currentPage) ?? 0, pages),
        cover: form.cover,
      })
    } catch (failure) {
      setError(saveErrorMessage(failure))
    }
  }

  return (
    <form className="add-form" onSubmit={submit}>
      <div className="add-form-book">
        <CoverPicker
          book={{ ...form, shortTitle: shortTitle(form.title) }}
          size="card"
          onChange={(cover) => update({ cover })}
          onError={setError}
        />
        <div className="add-form-fields">
          <label className="field">
            <span>Título</span>
            <input required value={form.title} onChange={(event) => update({ title: event.target.value })} />
          </label>
          <label className="field">
            <span>Autor</span>
            <input
              value={form.author}
              list={authorsId}
              placeholder="Autor desconocido"
              autoComplete="off"
              onChange={(event) => update({ author: event.target.value })}
            />
            <datalist id={authorsId}>
              {authors.map((name) => (
                <option key={name} value={name} />
              ))}
            </datalist>
            {groupedWith && groupedWith !== form.author.trim() && <span className="field-hint">Se agrupará con {groupedWith}</span>}
          </label>
        </div>
      </div>
      <div className="field-row">
        <label className="field">
          <span>Páginas</span>
          <input type="number" inputMode="numeric" min={1} value={form.pages} onChange={(event) => update({ pages: event.target.value })} />
        </label>
        {showProgress && (
          <label className="field">
            <span>Página actual</span>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              max={positiveInt(form.pages) ?? undefined}
              placeholder="0"
              className="field-input--value"
              value={form.currentPage}
              onChange={(event) => update({ currentPage: event.target.value })}
            />
          </label>
        )}
      </div>
      {children}
      {error && (
        <p className="status" role="alert">
          {error}
        </p>
      )}
      <div className="btn-row">
        <button type="button" className="btn btn--ghost" onClick={onCancel}>
          {cancelLabel}
        </button>
        <button type="submit" className="btn btn--solid" disabled={!form.title.trim()}>
          {submitLabel}
        </button>
      </div>
    </form>
  )
}
