/** Colours for a friend's half of the share card, taken from their avatar. */

const hex = (rgb: number[]) =>
  `#${rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`

const toHsl = (r: number, g: number, b: number) => {
  const [R, G, B] = [r / 255, g / 255, b / 255]
  const max = Math.max(R, G, B)
  const min = Math.min(R, G, B)
  const d = max - min
  const l = (max + min) / 2
  if (!d) return [0, 0, l]
  const s = d / (1 - Math.abs(2 * l - 1))
  const h = max === R ? ((G - B) / d + 6) % 6 : max === G ? (B - R) / d + 2 : (R - G) / d + 4
  return [h * 60, s, l]
}
const fromHsl = (h: number, s: number, l: number) => {
  const f = (n: number) => {
    const k = (n + h / 30) % 12
    return 255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)))
  }
  return hex([f(0), f(8), f(4)])
}
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))

/**
 * The hue that colours most of a picture, moved to a strength that reads on both
 * themes. Empty for a black and white picture.
 */
export function accent(pixels: ArrayLike<number>, channels: number): string {
  const bins = Array.from({ length: 24 }, () => ({ w: 0, x: 0, y: 0, s: 0, l: 0 }))
  const count = pixels.length / channels
  for (let i = 0; i < pixels.length; i += channels) {
    const [h, s, l] = toHsl(pixels[i], pixels[i + 1], pixels[i + 2])
    // colourful mid-tones speak for a picture; near-white and near-black do not
    const w = s * (1 - Math.abs(2 * l - 1)) ** 1.2
    if (w < 0.06) continue
    const bin = bins[Math.floor(h / 15) % 24]
    bin.w += w
    bin.x += w * Math.cos((h * Math.PI) / 180)
    bin.y += w * Math.sin((h * Math.PI) / 180)
    bin.s += w * s
    bin.l += w * l
  }
  const best = bins.reduce((a, b) => (b.w > a.w ? b : a))
  if (best.w / count < 0.012) return ''
  const h = ((Math.atan2(best.y, best.x) * 180) / Math.PI + 360) % 360
  return fromHsl(h, clamp(best.s / best.w, 0.5, 0.82), clamp(best.l / best.w, 0.45, 0.6))
}

/** A lighter partner for an accent. */
export const lighter = (colour: string, k = 0.45) => {
  const rgb = [1, 3, 5].map((i) => parseInt(colour.slice(i, i + 2), 16))
  return hex(rgb.map((v) => v + (255 - v) * k))
}
