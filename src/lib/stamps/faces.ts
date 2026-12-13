/**
 * Avatars for the share cards, fetched at build time. A card is exported through a
 * canvas, which may only hold pictures from this site, and most friends' hosts do
 * not allow theirs to be read from here.
 */
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

import { accent } from './colour'
import type { Face } from './types'

const MAX_BYTES = 12 * 1024 * 1024

async function toFace(input: Buffer): Promise<Face> {
  const square = sharp(input, { limitInputPixels: 80_000_000 })
    .rotate()
    .resize(280, 280, { fit: 'cover' })
    .flatten({ background: '#fff' })
  const picture = await square.clone().webp({ quality: 82 }).toBuffer()
  const { data, info } = await sharp(picture)
    .resize(48, 48)
    .raw()
    .toBuffer({ resolveWithObject: true })
  return {
    src: `data:image/webp;base64,${picture.toString('base64')}`,
    color: accent(data, info.channels)
  }
}

/** Null when the avatar is gone or unreadable; the card then draws the friend's motif. */
export async function friendFace(url: string): Promise<Face | null> {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(10_000) })
    if (!res.ok || Number(res.headers.get('content-length') ?? 0) > MAX_BYTES) return null
    const body = Buffer.from(await res.arrayBuffer())
    return body.length > MAX_BYTES ? null : await toFace(body)
  } catch {
    return null
  }
}

export const joyeFace = () => toFace(fs.readFileSync(path.resolve('./src/assets/avatar.png')))
