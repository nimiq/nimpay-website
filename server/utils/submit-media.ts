import type { MiniAppMedia, MiniAppMediaSlot } from '../../shared/miniAppMedia.ts'
import { Buffer } from 'node:buffer'
import { MAX_SCREENSHOTS, miniAppImageExtension } from '../../shared/miniAppMedia.ts'

const MAX_SUBMISSION_BYTES = 10_000_000

export async function readMiniAppSubmissionBody(stream: ReadableStream<Uint8Array>) {
  const reader = stream.getReader()
  const chunks: Uint8Array[] = []
  let size = 0

  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done)
        break
      size += value.byteLength
      if (size > MAX_SUBMISSION_BYTES) {
        void reader.cancel().catch(() => {})
        throw new RangeError('Submission exceeds the maximum upload size')
      }
      chunks.push(value)
    }

    return JSON.parse(Buffer.concat(chunks).toString('utf8')) as unknown
  }
  finally {
    reader.releaseLock()
  }
}

export function prepareMiniAppMedia(appId: string, uploads: MiniAppMedia) {
  const files: { path: string, content: Uint8Array }[] = []
  const media: MiniAppMedia = {}

  function addImage(encoded: string, name: string, slot: MiniAppMediaSlot) {
    const content = Buffer.from(encoded, 'base64')
    if (content.toString('base64') !== encoded)
      throw new Error('Invalid image encoding.')
    const extension = miniAppImageExtension(content, slot)
    const path = `./assets/mini-apps/${appId}/${name}.${extension}`
    files.push({ path, content })
    return path
  }

  const description = uploads.description?.trim()
  if (description)
    media.description = description
  if (uploads.cover !== undefined)
    media.cover = addImage(uploads.cover, 'cover', 'cover')
  if (uploads.wide !== undefined)
    media.wide = addImage(uploads.wide, 'wide', 'wide')
  if (uploads.screenshots?.length) {
    if (uploads.screenshots.length > MAX_SCREENSHOTS)
      throw new Error(`Upload up to ${MAX_SCREENSHOTS} screenshots.`)
    media.screenshots = uploads.screenshots.map((encoded, index) => addImage(encoded, `screenshot-${index + 1}`, 'screenshots'))
  }

  return { files, media: Object.keys(media).length ? media : undefined }
}
