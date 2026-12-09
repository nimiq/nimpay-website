/* eslint-disable test/no-import-node-test -- The repo runs tests with Node. */
import assert from 'node:assert/strict'
import { Buffer } from 'node:buffer'
import { test } from 'node:test'
import { prepareMiniAppMedia, readMiniAppSubmissionBody } from '../server/utils/submit-media.ts'

function pngHeader(width: number, height: number) {
  const bytes = Buffer.alloc(33)
  Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex').copy(bytes)
  bytes.writeUInt32BE(width, 16)
  bytes.writeUInt32BE(height, 20)
  return bytes
}

test('creates an owned asset path and preserves the exact uploaded binary', () => {
  const bytes = pngHeader(1080, 2340)
  const { media, files } = prepareMiniAppMedia('nimiq-example', {
    description: '  A full description  ',
    screenshots: [bytes.toString('base64')],
  })
  assert.deepEqual(media, {
    description: 'A full description',
    screenshots: ['./assets/mini-apps/nimiq-example/screenshot-1.png'],
  })
  assert.deepEqual(files, [{ path: './assets/mini-apps/nimiq-example/screenshot-1.png', content: bytes }])
})

test('rejects invalid bytes and images with the wrong dimensions', () => {
  assert.throws(() => prepareMiniAppMedia('nimiq-example', { cover: 'broken!' }))
  assert.throws(() => prepareMiniAppMedia('nimiq-example', { cover: pngHeader(390, 844).toString('base64') }), /1200.*1800/)
})

test('keeps submissions without optional media valid', () => {
  assert.deepEqual(prepareMiniAppMedia('nimiq-example', {}), { files: [], media: undefined })
})

test('reads an existing JSON submission and limits combined upload chunks', async () => {
  const request = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(Buffer.from('{"name":'))
      controller.enqueue(Buffer.from('"Example"}'))
      controller.close()
    },
  })
  assert.deepEqual(await readMiniAppSubmissionBody(request), { name: 'Example' })

  const oversized = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(new Uint8Array(5_000_000))
      controller.enqueue(new Uint8Array(5_000_001))
      controller.close()
    },
  })
  await assert.rejects(readMiniAppSubmissionBody(oversized), RangeError)
})
