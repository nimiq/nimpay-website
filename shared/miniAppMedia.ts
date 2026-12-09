import { imageMeta } from 'image-meta'

export const MAX_IMAGE_BYTES = 1_000_000
export const MAX_MEDIA_DESCRIPTION = 2000
export const MAX_SCREENSHOTS = 5

export const MINI_APP_MEDIA_DIMENSIONS = {
  cover: { width: 1200, height: 1800 },
  wide: { width: 1920, height: 1080 },
  screenshots: { width: 1080, height: 2340 },
} as const

export type MiniAppMediaSlot = keyof typeof MINI_APP_MEDIA_DIMENSIONS

export interface MiniAppMedia {
  description?: string
  cover?: string
  wide?: string
  screenshots?: string[]
}

export function miniAppImageExtension(bytes: Uint8Array, slot: MiniAppMediaSlot) {
  if (!bytes.length || bytes.length > MAX_IMAGE_BYTES)
    throw new Error('Each image must be at most 1 MB.')

  const { width, height } = MINI_APP_MEDIA_DIMENSIONS[slot]
  const image = imageMeta(bytes)
  if (image.type !== 'png' && image.type !== 'jpg' && image.type !== 'webp')
    throw new Error('Use a PNG, JPEG or WebP image.')
  if (image.width !== width || image.height !== height)
    throw new Error(`The image must be ${width} × ${height} px.`)
  return image.type
}
