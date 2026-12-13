/**
 * Share cards: two stamps printed side by side and never torn apart, the friend's
 * blog on the left and this one on the right. One picture runs across both, each
 * half is tinted with its owner's colour, and a single postmark joins the seam.
 * The picture is the month they met; every visitor of that exact day is in it.
 */
import { lighter } from './colour'
import { esc, fit, INK_DIM, INK_TEXT, n1, nextId, nf, PAPER, perf, svg, text, wid } from './draw'
import { DAY_INK, INK, INK_FILTER, MARK_CSS, motif, NIGHT_VARS, seal } from './marks'
import { drawScene, SCENES } from './scenes'
import type { DayRow, Face, Friend, Guest, SceneOpts, StampsData } from './types'

const BOLD = 'font-weight="700"'
const FG = `fill="${INK_TEXT}"`
const DIM = `fill="${INK_DIM}"`
/** Behind every night card; the day cards take a colour from their picture. */
const NIGHT_DEEP = '#0c0f24'
/** This site's half of the card. */
const HOME = {
  name: 'Joye Blog',
  intro: 'Stay hungry, stay foolish',
  host: 'joyehuang.me',
  color: '#fe6a4a',
  light: '#ffbf3c'
}
export const CARD_SIZE = { tall: [1080, 1440], wide: [1200, 630] } as const

/** Where things go on each card, in pixels; `zoom` is the size of a scene unit. */
const LAYOUT = {
  tall: {
    sheet: [40, 40, 1000, 1360],
    hole: [40, 13],
    art: [84, 84, 912, 900],
    zoom: 2.2,
    seal: [540, 992, 4],
    name: [1200, 64],
    intro: [1252, 27, 36, 2],
    host: [1348, 28],
    text: 398
  },
  wide: {
    sheet: [24, 23, 1152, 584],
    hole: [32, 10],
    art: [56, 55, 1088, 386],
    zoom: 1.9,
    seal: [600, 452, 2.55],
    name: [496, 42],
    intro: [524, 18, 24, 2],
    host: [579, 20],
    text: 416
  }
} as const

export interface CardLook {
  dark: boolean
  /** Avatars; a missing one is replaced by the friend's motif */
  friend: Face | null
  joye: Face | null
  /** data: URL; exported images cannot load the page's web font */
  font?: string
}

/** Break text at `w` ems; CJK anywhere, latin at words, never before punctuation. */
const wrap = (s: string, w: number, max = 2) => {
  const out = ['']
  for (const k of s.match(/[!-~]+|\s|[^!-~\s]/g) ?? []) {
    const last = out[out.length - 1]
    if (last && wid(last + k) > w && !/^[，。、；：！？,.!?]/.test(k)) out.push('')
    if (k.trim() || out[out.length - 1]) out[out.length - 1] += k
  }
  if (out.length > max) {
    out.length = max
    while (wid(out[max - 1]) > w - 1) out[max - 1] = [...out[max - 1]].slice(0, -1).join('')
    out[max - 1] = out[max - 1].trimEnd() + '…'
  }
  return out
}

const portrait = (src: string) => {
  const id = nextId('face')
  return `<clipPath id="${id}"><circle r="25"/></clipPath><image href="${esc(src)}" x="-25" y="-25" width="50" height="50" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id})"/>`
}

export function createCards(data: StampsData) {
  const byDay: Record<string, DayRow> = Object.fromEntries(data.stats.days.map((d) => [d[0], d]))
  const firstDay = data.stats.days[0][0]

  /** The month's scene and the visitors of the day; before analytics, a quiet night in the snow. */
  const dayOf = (f: Friend) => {
    const key = f.since < firstDay ? 'solo' : `2026-${f.since.slice(5, 7)}`
    return { key, n: byDay[f.since]?.[1] ?? 0, scene: SCENES[key] }
  }

  /** Who is who in the picture. */
  const legend = (f: Friend) => {
    const { n, scene } = dayOf(f)
    const [doing, where] = scene.us
    // the measure word alone: the picture already shows what they are
    const crowd = n && where ? `，${where} ${nf(n)} ${scene.word[0]}是那天的访客` : ''
    return `我们俩${doing}${crowd}。`
  }

  const picture = (f: Friend, shape: 'tall' | 'wide', pair: [Guest, Guest], dark: boolean) => {
    const { key, n, scene } = dayOf(f)
    const month = key.slice(5)
    const wide = shape === 'wide'
    const { art, zoom } = LAYOUT[shape]
    const W = art[2] / zoom
    const H = art[3] / zoom
    const boost: Record<string, number> = { '07': 1.5, '09': 1.15, '10': 1.3 }
    const density = Math.max(0.7, Math.min(1.8, Math.sqrt((W * H * 0.55) / Math.max(n, 1)) / 26))
    // a tulip and a kite are taller than they are wide
    const tallSize: Record<string, number> = { '05': 1.42, '06': 1.72, '07': 1.62, '09': 1.62 }
    const wideSize: Record<string, number> = {
      '04': 1.22,
      '05': 0.94,
      '06': 1.3,
      '07': 1.3,
      '09': 1.2,
      '12': 1.3
    }
    const size = wide ? (wideSize[month] ?? 1.5) : (tallSize[month] ?? 1.66)
    const y = H * ({ '05': 0.45, '12': 0.6, '06': 0.46 }[month] ?? (wide ? 0.47 : 0.42))
    const step = H * (wide ? 0.03 : 0.045)
    const x = wide ? 0.22 : 0.25
    const o: SceneOpts = {
      W,
      H,
      n,
      card: true,
      night: dark,
      k: density * (boost[month] ?? 1),
      salt: f.i * 97,
      hz: wide ? 0.2 : 0.24,
      size,
      tie: dark ? '#fff' : scene.tx,
      pair: [
        { guest: pair[0], x: W * x, y: y - step },
        { guest: pair[1], x: W * (1 - x), y: y + step }
      ]
    }
    if (month === '05') o.hz = 0.3
    if (month === '12') o.hz = 0.3
    if (month === '10') {
      const sk = wide ? 1.75 : 2.5
      Object.assign(o, { sx: W / 2, sy: H * (wide ? 0.4 : 0.3), sk, hz: wide ? 0.72 : 0.56 })
      o.size = wide ? 1.5 : 1.95
      const gap = 30 * sk
      const line = o.sy! + 4 * sk
      o.pair![0] = { guest: pair[0], x: W / 2 - gap, y: line }
      o.pair![1] = { guest: pair[1], x: W / 2 + gap, y: line }
    } else {
      const [a, b] = o.pair!
      const r = ({ '05': 52, '06': 60, '09': 58 }[month] ?? 58) * size
      o.ex = [
        { r, x: a.x, y: a.y },
        { r, x: b.x, y: b.y },
        // the string between them, and the postmark on the seam
        { x0: a.x, x1: b.x, y0: y - 8, y1: y + 46 * size },
        { r: 36 * (LAYOUT[shape].seal[2] / zoom), x: W / 2, y: H }
      ]
    }
    if (key === 'solo') o.n = 2
    return drawScene(key, null, o)
  }

  const body = (f: Friend, shape: 'tall' | 'wide', filter: string, look: CardLook) => {
    const { scene } = dayOf(f)
    const at = LAYOUT[shape]
    const [w, h] = CARD_SIZE[shape]
    const deep = look.dark ? NIGHT_DEEP : scene.deep
    const own = look.friend?.color || DAY_INK[f.ink]
    const pair: [Guest, Guest] = [
      {
        face: look.friend
          ? portrait(look.friend.src)
          : `<g class="vs" style="--c:${DAY_INK[f.ink]};--st-paper:#fff;stroke-width:2.400">${motif(f, 0.86)}</g>`,
        a: own,
        b: lighter(own)
      },
      { face: look.joye ? portrait(look.joye.src) : '', a: HOME.color, b: HOME.light }
    ]
    const [sx, sy, sw, sh] = at.sheet
    const half = sw / 2
    const tint = (x: number, colour: string) =>
      look.dark
        ? `<rect x="${x}" y="${sy}" width="${half}" height="${sh}" fill="${NIGHT_DEEP}"/><rect x="${x}" y="${sy}" width="${half}" height="${sh}" fill="${colour}" opacity=".27"/>`
        : `<rect x="${x}" y="${sy}" width="${half}" height="${sh}" fill="${colour}" opacity=".13"/>`

    // both halves carry the same three lines, mirrored around the seam
    const side = (x: number, anchor: string, name: string, intro: string, host: string) => {
      const attr = `text-anchor="${anchor}"`
      const [iy, size, lh, max] = at.intro
      return (
        text(x, at.name[0], fit(name, at.text, at.name[1]), name, `${BOLD} ${FG} ${attr}`) +
        wrap(intro, at.text / size, max)
          .map((l, i) => text(x, iy + i * lh, size, l, `${DIM} ${attr}`))
          .join('') +
        text(x, at.host[0], fit(host, at.text, at.host[1]), host, `${BOLD} ${FG} ${attr}`)
      )
    }
    const edge = at.art[0] + 8
    const [step, R] = at.hole
    const [px, py, ps] = at.seal
    return (
      `<rect width="${w}" height="${h}" fill="${deep}"/><rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" fill="${PAPER}"/>` +
      tint(sx, own) +
      tint(sx + half, HOME.color) +
      `<g transform="translate(${at.art[0]} ${at.art[1]}) scale(${at.zoom})">${picture(f, shape, pair, look.dark)}</g>` +
      perf(sx, sy, half, sh, 2, 1, deep, step, R) +
      side(edge, 'start', f.name, f.intro, f.host) +
      side(w - edge, 'end', HOME.name, HOME.intro, HOME.host) +
      `<g class="pm" style="--ink:${INK[f.ink]}"><g transform="translate(${px} ${py}) rotate(-11) scale(${ps})"><g class="ink" filter="url(#${filter})">${seal(f, HOME.host)}</g></g></g>`
    )
  }

  const cardSvg = (f: Friend, tall: boolean, look: CardLook) => {
    const shape = tall ? 'tall' : 'wide'
    const [w, h] = CARD_SIZE[shape]
    const filter = nextId('ink')
    const css = look.font
      ? `<style>@font-face{font-family:Satoshi;src:url(${look.font});font-weight:300 900}${MARK_CSS}</style>`
      : ''
    return svg(
      w,
      h,
      `<defs>${INK_FILTER(filter)}</defs>${css}${body(f, shape, filter, look)}`,
      `width="${n1(w)}" height="${n1(h)}"${look.dark ? ` style="${NIGHT_VARS}"` : ''} font-family="Satoshi, 'PingFang SC', 'Noto Sans SC', 'Microsoft YaHei', sans-serif"`
    )
  }
  return { cardSvg, legend }
}
