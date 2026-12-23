import type { Book } from './types'

export interface CoverColors {
  background: string
  color: string
}

const PALETTE: readonly CoverColors[] = [
  { background: '#C9A66B', color: '#2A1A08' },
  { background: '#A8503A', color: '#F6E7D6' },
  { background: '#BCD3E8', color: '#12233F' },
  { background: '#8A9A86', color: '#0F1A12' },
  { background: '#2A2F3A', color: '#E8DDC0' },
  { background: '#4A3A30', color: '#F0E2CF' },
  { background: '#F4F1EA', color: '#9A4310' },
]

function paletteIndex(id: string): number {
  let hash = 0x811c9dc5
  for (const char of id) hash = Math.imul(hash ^ char.charCodeAt(0), 0x01000193) >>> 0
  return hash % PALETTE.length
}

export function coverColors(id: string): CoverColors {
  return PALETTE[paletteIndex(id)]
}

export function coverColorsFor(ids: string[]): Map<string, CoverColors> {
  const colors = new Map<string, CoverColors>()
  let previous = -1
  for (const id of ids) {
    const base = paletteIndex(id)
    previous = base === previous ? (base + 1) % PALETTE.length : base
    colors.set(id, PALETTE[previous])
  }
  return colors
}

export type CoverSize = 'M' | 'L'

export function openLibraryCoverUrl(book: Pick<Book, 'isbn' | 'isbn13' | 'coverId'>, size: CoverSize = 'L'): string | null {
  if (book.coverId) return `https://covers.openlibrary.org/b/id/${book.coverId}-${size}.jpg`
  const isbn = book.isbn13 ?? book.isbn
  return isbn ? `https://covers.openlibrary.org/b/isbn/${isbn}-${size}.jpg?default=false` : null
}

export function openLibraryAuthorPhotoUrl(authorKey: string, size: CoverSize = 'M'): string {
  return `https://covers.openlibrary.org/a/olid/${authorKey}-${size}.jpg?default=false`
}

export const CUSTOM_COVER_SIZE = { width: 400, height: 600 }

export const PROFILE_PHOTO_SIZE = { width: 320, height: 320 }

const CUSTOM_IMAGE_QUALITY = 0.85

export interface CoverCrop {
  sx: number
  sy: number
  sw: number
  sh: number
  width: number
  height: number
}

export function coverCrop(width: number, height: number, size = CUSTOM_COVER_SIZE): CoverCrop {
  const ratio = size.width / size.height
  const [sw, sh] = width / height > ratio ? [height * ratio, height] : [width, width / ratio]
  const scale = Math.min(1, size.width / sw)
  return { sx: (width - sw) / 2, sy: (height - sh) / 2, sw, sh, width: Math.round(sw * scale), height: Math.round(sh * scale) }
}

async function croppedImage(file: Blob, size: typeof CUSTOM_COVER_SIZE): Promise<string> {
  const image = await createImageBitmap(file)
  const { sx, sy, sw, sh, width, height } = coverCrop(image.width, image.height, size)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  canvas.getContext('2d')?.drawImage(image, sx, sy, sw, sh, 0, 0, width, height)
  image.close()
  return canvas.toDataURL('image/jpeg', CUSTOM_IMAGE_QUALITY)
}

export const customCoverFromFile = (file: Blob) => croppedImage(file, CUSTOM_COVER_SIZE)

export const profilePhotoFromFile = (file: Blob) => croppedImage(file, PROFILE_PHOTO_SIZE)
