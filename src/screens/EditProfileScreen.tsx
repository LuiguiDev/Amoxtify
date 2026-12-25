import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { BackLink } from '../components/BackLink'
import { ProfilePhoto } from '../components/ProfilePhoto'
import { useApp } from '../hooks/useApp'
import { useBack } from '../hooks/useBack'
import { downloadBackup, parseBackup, type BackupData } from '../lib/backup'
import { profilePhotoFromFile } from '../lib/covers'
import { countLabel } from '../lib/format'
import { toHandle } from '../lib/profile'
import type { Profile } from '../lib/types'

const MAX_LENGTH = 30
const backupDate = new Intl.DateTimeFormat('es', { dateStyle: 'long', timeStyle: 'short' })

export function EditProfileScreen() {
  const { profile, saveProfile, getBackupData, restoreBackup } = useApp()
  const back = useBack('/estadisticas')
  const [form, setForm] = useState(profile)
  const [error, setError] = useState<string | null>(null)
  const backupInput = useRef<HTMLInputElement>(null)
  const [pendingBackup, setPendingBackup] = useState<BackupData | null>(null)
  const [readingBackup, setReadingBackup] = useState(false)
  const [backupStatus, setBackupStatus] = useState<{ role: 'status' | 'alert'; message: string } | null>(null)
  const name = form.name.trim()

  const update = (changes: Partial<Profile>) => setForm((current) => ({ ...current, ...changes }))

  const changePhoto = (photo: string | null) => {
    update({ photo })
    setError(null)
  }

  const pickPhoto = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try {
      changePhoto(await profilePhotoFromFile(file))
    } catch {
      setError('No se pudo leer la imagen. Prueba con otra.')
    }
  }

  const save = (event: FormEvent) => {
    event.preventDefault()
    if (!name) return
    try {
      saveProfile({ ...form, name, handle: toHandle(form.handle) })
    } catch {
      return setError('No queda espacio para guardar los cambios. Prueba sin cambiar la foto.')
    }
    back()
  }

  const exportBackup = () => {
    try {
      const backup = getBackupData()
      const books = backup.addedBooks.filter(({ id }) => !backup.overrides[id]?.removed)
      downloadBackup(backup)
      setBackupStatus({ role: 'status', message: `Respaldo descargado con ${countLabel(books.length, 'libro', 'libros')}.` })
    } catch {
      setBackupStatus({ role: 'alert', message: 'No se pudo descargar el respaldo.' })
    }
  }

  const importBackup = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setPendingBackup(null)
    setBackupStatus(null)
    setReadingBackup(true)
    try {
      const raw = await file.text()
      try {
        setPendingBackup(parseBackup(raw))
      } catch (error) {
        setBackupStatus({ role: 'alert', message: error instanceof Error ? error.message : 'El archivo no es un respaldo válido de Amoxtify.' })
      }
    } catch {
      setBackupStatus({ role: 'alert', message: 'No se pudo leer el archivo de respaldo.' })
    } finally {
      setReadingBackup(false)
    }
  }

  const confirmRestore = () => {
    if (!pendingBackup) return
    try {
      restoreBackup(pendingBackup)
      setForm(pendingBackup.profile)
      setError(null)
      setPendingBackup(null)
      setBackupStatus({ role: 'status', message: 'Respaldo restaurado.' })
    } catch (error) {
      const message =
        error instanceof DOMException && error.name === 'QuotaExceededError'
          ? 'No queda espacio para restaurar el respaldo. Tus datos no cambiaron.'
          : 'No se pudo restaurar el respaldo.'
      setBackupStatus({ role: 'alert', message })
    }
  }

  return (
    <main className="screen book-screen">
      <BackLink label="Estadísticas" onClick={back} />
      <header className="screen-header">
        <h1 className="display gt gt--light">Editar perfil</h1>
        <p className="subtitle">También aparece en las historias que compartes.</p>
      </header>

      <form className="add-form" onSubmit={save}>
        <div className="cover-picker">
          <label className="cover-picker-choose">
            <ProfilePhoto profile={form} className="profile-avatar profile-avatar--large" />
            <span className="cover-picker-action">Cambiar foto</span>
            <input type="file" accept="image/*" className="visually-hidden" onChange={pickPhoto} />
          </label>
          {form.photo && (
            <button type="button" className="cover-picker-action cover-picker-action--muted" onClick={() => changePhoto(null)}>
              Volver a la original
            </button>
          )}
        </div>

        <label className="field">
          <span>Nombre</span>
          <input required maxLength={MAX_LENGTH} autoComplete="name" value={form.name} onChange={(event) => update({ name: event.target.value })} />
        </label>
        <label className="field">
          <span>Usuario (opcional)</span>
          <input
            maxLength={MAX_LENGTH + 1}
            placeholder="@usuario"
            autoComplete="off"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            value={form.handle}
            onChange={(event) => update({ handle: event.target.value })}
          />
        </label>

        {error && (
          <p className="status" role="alert">
            {error}
          </p>
        )}

        <div className="btn-row">
          <button type="button" className="btn btn--ghost" onClick={back}>
            Cancelar
          </button>
          <button type="submit" className="btn btn--solid" disabled={!name}>
            Guardar
          </button>
        </div>
      </form>

      <section className="section glass backup-section" aria-labelledby="backup-heading">
        <h2 className="eyebrow" id="backup-heading">
          Respaldo de datos
        </h2>
        <p className="subtitle">Exporta todos tus datos de lectura como un archivo JSON o restaura un respaldo anterior.</p>
        <div className="btn-row backup-actions">
          <button type="button" className="btn btn--ghost" onClick={exportBackup}>
            Exportar respaldo
          </button>
          <button type="button" className="btn btn--ghost" disabled={readingBackup} onClick={() => backupInput.current?.click()}>
            Importar respaldo
          </button>
          <input ref={backupInput} type="file" accept="application/json,.json" hidden onChange={importBackup} />
        </div>

        {pendingBackup && (
          <div className="section glass backup-confirm">
            <h3 className="eyebrow">¿Restaurar respaldo?</h3>
            <p className="subtitle">
              Respaldo del <time dateTime={pendingBackup.exportedAt}>{backupDate.format(new Date(pendingBackup.exportedAt))}</time>.
              Al restaurarlo, se reemplazarán todos tus datos actuales.
            </p>
            <div className="btn-row">
              <button
                type="button"
                className="btn btn--ghost"
                onClick={() => {
                  setPendingBackup(null)
                  setBackupStatus(null)
                }}
              >
                Cancelar
              </button>
              <button type="button" className="btn btn--solid" onClick={confirmRestore}>
                Restaurar
              </button>
            </div>
          </div>
        )}

        {backupStatus && (
          <p className="status" role={backupStatus.role}>
            {backupStatus.message}
          </p>
        )}
      </section>
    </main>
  )
}
