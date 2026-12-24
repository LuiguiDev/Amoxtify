import { useCallback, useState } from 'react'
import { PROFILE } from '../config'
import { loadRecord, readStorage, type StorageEntry } from '../lib/storage'
import type { Profile } from '../lib/types'

const PROFILE_KEY = 'lecturas:profile:v1'
const FAVORITES_KEY = 'lecturas:favorites:v1'

export function profileStorageEntries(profile: Profile, favoriteIds: string[]): StorageEntry[] {
  return [
    [PROFILE_KEY, profile],
    [FAVORITES_KEY, favoriteIds],
  ]
}

function loadProfile(): Profile {
  const { name, handle, photo } = loadRecord<unknown>(PROFILE_KEY)
  return {
    name: typeof name === 'string' && name ? name : PROFILE.name,
    handle: typeof handle === 'string' ? handle : PROFILE.handle,
    photo: typeof photo === 'string' ? photo : null,
  }
}

function loadFavorites(): string[] {
  const saved = readStorage(FAVORITES_KEY)
  return Array.isArray(saved) ? saved.filter((id) => typeof id === 'string') : []
}

export function useProfile() {
  const [profile, setProfile] = useState(loadProfile)
  const [favoriteIds, setFavoriteIds] = useState(loadFavorites)

  const saveProfile = useCallback((next: Profile) => {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(next))
    setProfile(next)
  }, [])

  const saveFavorites = useCallback((ids: string[]) => {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(ids))
    setFavoriteIds(ids)
  }, [])

  const restoreProfile = useCallback((next: Profile, ids: string[]) => {
    setProfile(next)
    setFavoriteIds(ids)
  }, [])

  return { profile, saveProfile, favoriteIds, saveFavorites, restoreProfile }
}
