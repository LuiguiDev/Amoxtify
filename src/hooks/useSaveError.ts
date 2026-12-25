import { useCallback, useState } from 'react'
import { saveErrorMessage } from '../lib/storage'

export function useSaveError() {
  const [error, setError] = useState<string | null>(null)

  const attempt = useCallback((save: () => void): boolean => {
    try {
      save()
    } catch (failure) {
      setError(saveErrorMessage(failure))
      return false
    }
    setError(null)
    return true
  }, [])

  return { error, attempt }
}
