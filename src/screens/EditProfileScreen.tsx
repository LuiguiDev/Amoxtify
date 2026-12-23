import { useState, type ChangeEvent, type FormEvent } from 'react'
import { BackLink } from '../components/BackLink'
import { ProfilePhoto } from '../components/ProfilePhoto'
import { useApp } from '../hooks/useApp'
import { useBack } from '../hooks/useBack'
import { profilePhotoFromFile } from '../lib/covers'
import { toHandle } from '../lib/profile'
import type { Profile } from '../lib/types'

const MAX_LENGTH = 30

export function EditProfileScreen() {
  const { profile, saveProfile } = useApp()
  const back = useBack('/estadisticas')
  const [form, setForm] = useState(profile)
  const [error, setError] = useState<string | null>(null)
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
    </main>
  )
}
