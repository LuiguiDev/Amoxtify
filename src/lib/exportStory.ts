import { STORY_SIZE } from '../config'

const NOISE_VARIABLES = ['--noise-bg', '--noise-tx']

const IMAGE_PLACEHOLDER = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='

let rasterizedNoise: Promise<[string, string][]> | undefined

async function rasterize(source: string): Promise<string> {
  const image = new Image()
  image.src = source
  await image.decode()
  const canvas = document.createElement('canvas')
  canvas.width = image.naturalWidth
  canvas.height = image.naturalHeight
  canvas.getContext('2d')?.drawImage(image, 0, 0)
  return canvas.toDataURL('image/png')
}

function noiseAsPng(): Promise<[string, string][]> {
  rasterizedNoise ??= Promise.all(
    NOISE_VARIABLES.map(async (name): Promise<[string, string]> => {
      const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
      const source = value.match(/^url\(["']?(.*?)["']?\)$/)?.[1]
      return [name, source ? `url("${await rasterize(source)}")` : value]
    }),
  )
  return rasterizedNoise
}

export async function renderStoryPng(node: HTMLElement, fileName: string): Promise<File> {
  const [{ toBlob }, noise] = await Promise.all([import('html-to-image'), noiseAsPng(), document.fonts.ready])
  for (const [name, value] of noise) node.style.setProperty(name, value)
  try {
    const blob = await toBlob(node, {
      ...STORY_SIZE,
      pixelRatio: 1,
      style: { transform: 'none' },
      imagePlaceholder: IMAGE_PLACEHOLDER,
      onImageErrorHandler: () => undefined,
    })
    if (!blob) throw new Error('No se pudo generar la imagen')
    return new File([blob], fileName, { type: 'image/png' })
  } finally {
    for (const [name] of noise) node.style.removeProperty(name)
  }
}

export function downloadFile(file: File) {
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = file.name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
