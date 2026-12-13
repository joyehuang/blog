/** Small SVG string helpers shared by the stamp pictures. */
import type { Rng } from './types'

// Paper and ink follow the theme: the variables are set for `.dark` in StampStyles.astro
// and on the root of a night share card; without them the day colours apply.
export const PAPER = 'var(--st-paper, #fff)'
export const INK_TEXT = 'var(--st-ink, #23285c)'
export const INK_DIM = 'var(--st-dim, #565c86)'

let uid = 0
export const nextId = (prefix: string) => `st-${prefix}${uid++}`

export const esc = (s: string | number) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
export const nf = (n: number) => n.toLocaleString('en-US')
export const n1 = (v: number) => +v.toFixed(1)
export const mix = (a: number, b: number, k: number) => a + (b - a) * k
export const pickc = <T>(r: Rng, a: T[]): T => a[Math.floor(r() * a.length)]

/** Seeded random numbers, so every picture is drawn the same way each time. */
export const rng = (seed: number): Rng => {
  let s = seed
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
/** Stable jitter in [-a, a] for item i. */
export const jit = (i: number, a: number) => (rng(i * 7919 + 13)() - 0.5) * 2 * a

/** Rough text width in ems. */
export const wid = (s: string) =>
  [...s].reduce(
    (n, c) =>
      n +
      (c.charCodeAt(0) > 255 ? 1 : /[mwMW@]/.test(c) ? 0.86 : /[il.\-'| ]/.test(c) ? 0.3 : 0.58),
    0
  )
export const fit = (s: string, w: number, max: number) => n1(Math.min(max, w / wid(s)))

export const svg = (w: number, h: number, body: string, attr = '') =>
  `<svg viewBox="0 0 ${n1(w)} ${n1(h)}" xmlns="http://www.w3.org/2000/svg" ${attr}>${body}</svg>`
export const text = (x: number, y: number, size: number, s: string | number, attr = '') =>
  `<text x="${n1(x)}" y="${n1(y)}" font-size="${n1(size)}" ${attr}>${esc(s)}</text>`

export const at = (x: number, y: number, s: number, body: string, rot = 0) =>
  `<g transform="translate(${n1(x)} ${n1(y)})${rot ? ` rotate(${n1(rot)})` : ''} scale(${s.toFixed(2)})">${body}</g>`

/** Vertical gradient sky. */
export const fillSky = (W: number, H: number, stops: string[], h = H) => {
  const id = nextId('g')
  return `<defs><linearGradient id="${id}" x2="0" y2="1">${stops
    .map((c, i) => `<stop offset="${i / (stops.length - 1)}" stop-color="${c}"/>`)
    .join('')}</linearGradient></defs><rect width="${W}" height="${n1(h)}" fill="url(#${id})"/>`
}
export const cloud = (x: number, y: number, s: number, c = '#fff', o = 1) =>
  `<path transform="translate(${n1(x)} ${n1(y)}) scale(${s})" fill="${c}" opacity="${o}" d="M-30 10a11 11 0 0 1 3-21.500A17 17 0 0 1 5-17a13 13 0 0 1 22 8A10 10 0 0 1 28 10Z"/>`
export const hill = (
  W: number,
  y: number,
  a: number,
  p: { f: number; o: number },
  c: string,
  H: number
) => {
  let d = `M-4 ${H + 4}`
  for (let x = -W / 16; x <= W * 1.07; x += W / 16)
    d += `L${n1(x)} ${n1(y + Math.sin((x / W) * 6.28 * p.f + p.o) * a + Math.sin((x / W) * 13 + p.o * 2) * a * 0.35)}`
  return `<path d="${d}V${H + 4}Z" fill="${c}" stroke="${c}" stroke-linejoin="round" stroke-width="3"/>`
}
export const dots = (n: number, W: number, H: number, r: Rng, c: string, a = 0.6, b = 1.5) =>
  Array.from(
    { length: n },
    () =>
      `<circle cx="${n1(r() * W)}" cy="${n1(r() * H)}" r="${n1(a + r() * (b - a))}" fill="${c}" opacity="${(0.45 + r() * 0.5).toFixed(2)}"/>`
  ).join('')
export const pine = (x: number, y: number, s: number, c = '#1d5a58', t = '#eef4ff') =>
  at(
    x,
    y,
    s,
    `<path d="M0 0v-5" stroke="#3b2a3a" stroke-width="2.500"/><path d="M-9-4H9L0-17ZM-7.500-12H7.500L0-23ZM-5.500-19H5.500L0-29Z" fill="${c}"/><path d="M-5.500-19H5.500L0-29ZM-7.500-12-3-17 0-14 3-17 7.500-12 4-13 0-11-4-13Z" fill="${t}"/>`
  )

/** Perforation holes along every edge of a cols x rows sheet. */
export const perf = (
  x0: number,
  y0: number,
  w: number,
  h: number,
  cols: number,
  rows: number,
  fill: string,
  step = 9,
  R = 3
) => {
  const nx = Math.round(w / step)
  const ny = Math.round(h / step)
  let o = ''
  const hole = (x: number, y: number) => (o += `<circle cx="${n1(x)}" cy="${n1(y)}" r="${R}"/>`)
  for (let c = 0; c <= cols; c++)
    for (let i = 0; i <= ny * rows; i++) hole(x0 + c * w, y0 + (i * h) / ny)
  for (let r = 0; r <= rows; r++)
    for (let i = 0; i <= nx * cols; i++) if (i % nx) hole(x0 + (i * w) / nx, y0 + r * h)
  return `<g fill="${fill}">${o}</g>`
}

/** Outline of a stamp torn from its sheet: half-round bites along all four sides. */
export const stampPath = (w: number, h: number, R = 3.6, step = 11.6) => {
  const side = (length: number, ux: number, uy: number) => {
    const n = Math.round(length / step)
    const tooth = length / n - 2 * R
    const go = (d: number) => `l${+(ux * d).toFixed(2)} ${+(uy * d).toFixed(2)}`
    const bite = `a${R} ${R} 0 0 0 ${ux * 2 * R} ${uy * 2 * R}`
    return go(tooth / 2) + Array(n).fill(bite).join(go(tooth)) + go(tooth / 2)
  }
  return `M0 0${side(w, 1, 0)}${side(h, 0, 1)}${side(w, -1, 0)}${side(h, 0, -1)}Z`
}

const rgb = (hex: string) => {
  const h = hex.length === 4 ? [...hex.slice(1)].map((c) => c + c).join('') : hex.slice(1)
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16))
}
const MOONLIGHT = [0.3, 0.36, 0.6]
const DEEP = [9, 11, 28]
/**
 * Moonlight for a daytime drawing: every colour sinks towards blue by `k`.
 * `lit` swaps colours that shine at night instead (sun to moon, dark windows to lamps).
 */
export const night = (art: string, k = 1, lit: Record<string, string> = {}) =>
  art.replace(/#(?:[0-9a-f]{6}|[0-9a-f]{3})\b/gi, (hex) => {
    if (lit[hex]) return lit[hex]
    const c = rgb(hex).map((v, i) => Math.round(mix(v, v * MOONLIGHT[i] + DEEP[i], k)))
    return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`
  })
