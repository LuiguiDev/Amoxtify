import { useState, type FormEvent, type ReactNode } from 'react'
import { saveErrorMessage } from '../lib/storage'
import { submissionFromForm, type BookDetailsFormValue, type BookDetailsSubmission } from './bookDetails'
import { BookDetailsFields } from './BookDetailsFields'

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
  const [form, setForm] = useState(initialValue)
  const [error, setError] = useState<string | null>(null)

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!form.title.trim()) return
    try {
      onSubmit(submissionFromForm(form, authors))
    } catch (failure) {
      setError(saveErrorMessage(failure))
    }
  }

  return (
    <form className="add-form" onSubmit={submit}>
      <BookDetailsFields
        value={form}
        authors={authors}
        showProgress={showProgress}
        onChange={(changes) => setForm((current) => ({ ...current, ...changes }))}
        onError={setError}
      />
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
