import { useEffect, useState } from 'react'
import { openLibraryAuthorPhotoUrl, type CoverSize } from '../lib/covers'
import { findAuthorKey } from '../lib/openLibrary'

const authorKeys = new Map<string, Promise<string | null>>()

function authorKey(name: string): Promise<string | null> {
  let request = authorKeys.get(name)
  if (!request) {
    request = findAuthorKey(name)
    request.catch(() => authorKeys.delete(name))
    authorKeys.set(name, request)
  }
  return request
}

export function useAuthorPhoto(name: string, size: CoverSize): string | null {
  const [found, setFound] = useState<{ name: string; key: string | null } | null>(null)

  useEffect(() => {
    if (name === 'Autor desconocido') return
    let active = true
    authorKey(name).then(
      (key) => active && setFound({ name, key }),
      () => {},
    )
    return () => {
      active = false
    }
  }, [name])

  return found?.name === name && found.key ? openLibraryAuthorPhotoUrl(found.key, size) : null
}
