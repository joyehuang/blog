/** Avatars for the share card, and the card as a PNG. */
import { accent } from './colour'
import { pause } from './stamper'
import type { Face } from './types'

const readUrl = (blob: Blob) =>
  new Promise<string>((done, fail) => {
    const reader = new FileReader()
    reader.onload = () => done(String(reader.result))
    reader.onerror = () => fail(reader.error)
    reader.readAsDataURL(blob)
  })

const known = new Map<string, Promise<Face | null>>()
/** An avatar prepared at build time (src/pages/links/faces). */
export const loadFace = (slug: string) => {
  let face = known.get(slug)
  if (!face) {
    face = fetch(`/links/faces/${slug}.json`)
      .then((res) => (res.ok ? (res.json() as Promise<Face | null>) : null))
      .catch(() => {
        known.delete(slug)
        return null
      })
    known.set(slug, face)
  }
  return face
}

/** An avatar somebody just typed in; null when its host does not let this page read it. */
export const readFace = async (url: string): Promise<Face | null> => {
  if (!url) return null
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(6000),
      referrerPolicy: 'no-referrer'
    })
    if (!res.ok) return null
    const picture = await createImageBitmap(await res.blob())
    const side = Math.min(picture.width, picture.height)
    const draw = (size: number) => {
      const canvas = Object.assign(document.createElement('canvas'), { width: size, height: size })
      const pen = canvas.getContext('2d')!
      pen.fillStyle = '#fff'
      pen.fillRect(0, 0, size, size)
      pen.drawImage(
        picture,
        (picture.width - side) / 2,
        (picture.height - side) / 2,
        side,
        side,
        0,
        0,
        size,
        size
      )
      return { canvas, pen }
    }
    return {
      src: draw(280).canvas.toDataURL('image/jpeg', 0.88),
      color: accent(draw(48).pen.getImageData(0, 0, 48, 48).data, 4)
    }
  } catch {
    return null
  }
}

let font: Promise<string> | undefined
const loadFont = () =>
  (font ??= fetch('/fonts/Satoshi-Variable.ttf')
    .then((res) => res.blob())
    .then(readUrl)
    .catch((e) => {
      font = undefined
      throw e
    }))

export async function toPng(
  draw: (font: string) => string,
  [w, h]: readonly [number, number]
): Promise<Blob> {
  const source = draw(await loadFont())
  const url = URL.createObjectURL(new Blob([source], { type: 'image/svg+xml' }))
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    // the embedded font and avatars need a moment after decode, or the first export misses them
    await pause(120)
    const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h })
    canvas.getContext('2d')!.drawImage(img, 0, 0)
    // toBlob waits for an idle browser and can take seconds, longer than a click stays valid
    // for the clipboard and for opening a tab
    return await (await fetch(canvas.toDataURL('image/png'))).blob()
  } finally {
    URL.revokeObjectURL(url)
  }
}
