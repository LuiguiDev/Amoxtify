import { useCallback, useMemo, useState } from 'react'
import { useOutletContext } from 'react-router'
import type { ToastMessage } from '../components/Toast'
import { authorNames } from '../lib/authors'
import { createBackup, type BackupData } from '../lib/backup'
import { coverColorsFor } from '../lib/covers'
import { currentlyReading } from '../lib/library'
import { favoriteBooks } from '../lib/profile'
import { finishedByYear } from '../lib/stats'
import type { Book, Profile } from '../lib/types'
import { useAppUpdate } from './useAppUpdate'
import { useLibrary } from './useLibrary'
import { profileStorageEntries, useProfile } from './useProfile'

export function useAppState() {
  const { backupState, restoreLibrary, importBooks, ...library } = useLibrary()
  const appUpdate = useAppUpdate()
  const { books } = library
  const { profile, hasProfile, saveProfile, favoriteIds, saveFavorites, restoreProfile } = useProfile()
  const reading = useMemo(() => currentlyReading(books), [books])
  const finished = useMemo(() => finishedByYear(books), [books])
  const read = useMemo(() => finished.flatMap((group) => group.books), [finished])
  const readColors = useMemo(() => coverColorsFor(read.map((book) => book.id)), [read])
  const shelf = useMemo(() => [...read, ...reading], [read, reading])
  const favorites = useMemo(() => favoriteBooks(shelf, favoriteIds), [shelf, favoriteIds])
  const authors = useMemo(() => authorNames(books), [books])
  const [toast, setToast] = useState<ToastMessage | null>(null)
  const dismissToast = useCallback(() => setToast(null), [])

  const getBackupData = () => createBackup({ ...backupState, profile, favorites: favoriteIds })
  const restoreBackup = (backup: BackupData) => {
    restoreLibrary(backup, profileStorageEntries(backup.profile, backup.favorites))
    restoreProfile(backup.profile, backup.favorites)
    dismissToast()
  }

  const start = (newProfile: Profile, imported: Book[] = []) => {
    const undo = importBooks(imported, profileStorageEntries(newProfile, favoriteIds))
    restoreProfile(newProfile, favoriteIds)
    return undo
  }

  return {
    ...library,
    ...appUpdate,
    profile,
    saveProfile,
    isNew: !hasProfile && !books.length,
    start,
    reading,
    finished,
    read,
    readColors,
    shelf,
    favorites,
    saveFavorites,
    getBackupData,
    restoreBackup,
    authors,
    toast,
    setToast,
    dismissToast,
  }
}

export function useApp() {
  return useOutletContext<ReturnType<typeof useAppState>>()
}
