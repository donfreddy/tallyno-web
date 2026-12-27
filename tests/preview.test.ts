import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { LANGS } from '../app/i18n/lang'
import { PREVIEW_SIZE, previewImagePath, type PreviewKind } from '../app/utils/preview'

const KINDS: PreviewKind[] = ['expense', 'round', 'group']

/** Width and height of a baseline or progressive JPEG, read from its SOF marker. */
function jpegSize(path: string) {
  const bytes = readFileSync(path)
  for (let i = 2; i < bytes.length;) {
    const marker = bytes[i + 1]!
    const length = bytes.readUInt16BE(i + 2)
    if (marker === 0xc0 || marker === 0xc2) return { width: bytes.readUInt16BE(i + 7), height: bytes.readUInt16BE(i + 5) }
    i += 2 + length
  }
  return null
}

describe('previewImagePath', () => {
  it('names the image by kind and language', () => {
    expect(previewImagePath('round', 'en')).toBe('/og/round-en.jpg')
    expect(previewImagePath('expense', 'fr')).toBe('/og/expense-fr.jpg')
  })

  it('has an image for every kind and language, at the size the page announces, light enough for WhatsApp', () => {
    for (const kind of KINDS) {
      for (const lang of LANGS) {
        const file = `public${previewImagePath(kind, lang)}`
        expect(existsSync(file), file).toBe(true)
        expect(jpegSize(file), file).toEqual(PREVIEW_SIZE)
        // WhatsApp drops preview images over about 300 KB.
        expect(readFileSync(file).length, file).toBeLessThan(300 * 1024)
      }
    }
  })
})
