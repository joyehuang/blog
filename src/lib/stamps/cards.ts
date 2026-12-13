/**
 * Share cards: one big stamp per friend. The picture is the month they came,
 * and every visitor of that exact day is drawn in it.
 */
import { fit, INK_DIM, INK_TEXT, mix, n1, nextId, nf, PAPER, perf, svg, text, wid } from './draw'
import { INK, INK_FILTER, mark, MARK_CSS, NIGHT_VARS } from './marks'
import { drawScene, SCENES } from './scenes'
import type { DayRow, Friend, SceneOpts, StampsData } from './types'

const BOLD = 'font-weight="700"'
const FG = `fill="${INK_TEXT}"`
const DIM = `fill="${INK_DIM}"`
/** Behind every night card; the day cards take a colour from their picture. */
const NIGHT_DEEP = '#0c0f24'
export const CARD_SIZE = { tall: [1080, 1440], wide: [1200, 630] } as const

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
    out[max - 1] = out[max - 1].trimEnd() + '…'
  }
  return out
}
const lines = (x: number, y: number, size: number, lh: number, arr: string[], attr: string) =>
  arr.map((l, i) => text(x, y + i * lh, size, l, attr)).join('')

export function createCards(data: StampsData) {
  const byDay: Record<string, DayRow> = Object.fromEntries(data.stats.days.map((d) => [d[0], d]))

  /** Friends who came before analytics existed get a scene of their own. */
  const dayOf = (f: Friend) => {
    const row = byDay[f.since]
    const key = row && SCENES[f.since.slice(0, 7)] ? f.since.slice(0, 7) : 'solo'
    return { key, n: key === 'solo' ? 1 : row[1], scene: SCENES[key] }
  }

  const story = (f: Friend) => {
    const { key, n, scene } = dayOf(f)
    return key === 'solo'
      ? '那时网站还没装统计，雪地里只画得出这一位朋友。'
      : `画里的 ${nf(n)} ${scene.word}，就是那天来过的 ${nf(n)} 位访客。`
  }

  const picture = (f: Friend, W: number, H: number, wide: boolean, dark: boolean) => {
    const { key, n } = dayOf(f)
    const month = key.slice(5)
    const density = Math.max(0.8, Math.min(1.9, Math.sqrt((W * H * 0.7) / n) / 26))
    const boost: Record<string, number> = { '07': 1.65, '09': 1.2, '10': 1.35 }
    const o: SceneOpts & { hx: number; hy: number } = {
      W,
      H,
      n,
      hero: f,
      card: true,
      night: dark,
      k: key === 'solo' ? 1 : density * (boost[month] ?? 1),
      salt: f.i * 97,
      hx: W * 0.5,
      hy: H * 0.47,
      hz: wide ? 0.2 : 0.24
    }
    if (key === 'solo') Object.assign(o, { hx: W * 0.6, hy: H * 0.36 })
    if (month === '05') Object.assign(o, { hz: 0.3, hy: H * (wide ? 0.5 : 0.46) })
    if (month === '08') Object.assign(o, { hx: W * 0.4, hy: H * 0.42 })
    if (month === '09') Object.assign(o, { hx: W * 0.42, hy: H * 0.46 })
    if (month === '10')
      Object.assign(o, {
        sx: W / 2,
        sy: H * (wide ? 0.29 : 0.28),
        sk: wide ? 1.35 : 1.75,
        hz: wide ? 0.56 : 0.52
      })
    if (month === '12') Object.assign(o, { hz: 0.3, hy: mix(H * 0.3 + 14, H, 0.5) })
    if (key !== 'solo' && month !== '10') {
      const r = { '05': 62, '06': 88, '12': 76 }[month] ?? 72
      o.ex = [
        { r, x: o.hx, y: o.hy },
        { x0: 0, x1: W * 0.36, y0: 0, y1: H * (wide ? 0.27 : 0.2) }
      ]
      if (month === '05') o.ex.push({ x0: o.hx - 30, x1: o.hx + 30, y0: o.hy, y1: o.hy + 130 })
    }
    return drawScene(key, null, o)
  }

  const jojo = (x: number, y: number, s: number) =>
    data.jojo
      ? `<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="190 160 900 900" overflow="visible">${data.jojo}</svg>`
      : ''

  const body = (f: Friend, tall: boolean, filter: string, dark: boolean) => {
    const { scene } = dayOf(f)
    const deep = dark ? NIGHT_DEEP : scene.deep
    const tx = dark ? '#fff' : scene.tx
    const postmark = (x: number, y: number, s: number) =>
      `<g class="pm" style="--ink:${INK[f.ink]}"><g transform="translate(${x} ${y}) rotate(-13) scale(${s})"><g class="ink" filter="url(#${filter})">${mark(f)}</g></g></g>`
    const title = (x: number, y: number, s: number) =>
      text(x, y, s, 'Joye Blog', `${BOLD} fill="${tx}"`) +
      text(x, y + s * 1.25, s * 0.78, `第 ${f.i + 1} 位朋友`, `font-weight="500" fill="${tx}"`)
    const date = `${f.since.replaceAll('-', '.')} 抵达。`
    const intro = f.intro || '刚刚抵达'
    if (tall) {
      const footer = date + story(f)
      return (
        `<rect width="1080" height="1440" fill="${deep}"/><rect x="40" y="40" width="1000" height="1360" fill="${PAPER}"/>` +
        perf(40, 40, 1000, 1360, 1, 1, deep, 40, 13) +
        `<g transform="translate(88 88) scale(2.2)">${picture(f, 411, 418, false, dark)}</g>` +
        title(122, 152, 40) +
        text(90, 1118, fit(f.name, 600, 100), f.name, `${BOLD} ${FG} letter-spacing="-1"`) +
        lines(92, 1176, 34, 46, wrap(intro, 21), DIM) +
        text(92, 1290, 30, f.host, `${BOLD} ${FG}`) +
        text(92, 1336, fit(footer, 724, 24), footer, DIM) +
        jojo(862, 1166, 120) +
        text(922, 1336, 22, 'joyehuang.me', `${BOLD} ${FG} text-anchor="middle"`) +
        postmark(838, 1000, 4.3)
      )
    }
    const probe = wrap(intro, 16, 9)
    const small = probe.length > 2 || (probe.length === 2 && wid(probe[1]) < 4)
    return (
      `<rect width="1200" height="630" fill="${deep}"/><rect x="24" y="23" width="1152" height="584" fill="${PAPER}"/>` +
      perf(24, 23, 1152, 584, 1, 1, deep, 32, 10) +
      `<g transform="translate(58 57) scale(1.72)">${picture(f, 366, 300, true, dark)}</g>` +
      title(82, 102, 29) +
      text(726, 128, fit(f.name, 400, 66), f.name, `${BOLD} ${FG} letter-spacing="-.5"`) +
      (small
        ? lines(728, 168, 21, 29, wrap(intro, 20), DIM)
        : lines(728, 172, 25, 35, probe, DIM)) +
      text(728, 256, 24, f.host, `${BOLD} ${FG}`) +
      text(728, 306, 21, date, DIM) +
      lines(728, 336, 21, 30, story(f).split(/(?<=，)/), DIM) +
      jojo(1010, 436, 100) +
      text(1060, 566, 20, 'joyehuang.me', `${BOLD} ${FG} text-anchor="middle"`) +
      postmark(756, 492, 2.9)
    )
  }

  /** `font` is a data: URL; exported images cannot load the page's web font. */
  const cardSvg = (f: Friend, tall: boolean, dark: boolean, font?: string) => {
    const [w, h] = CARD_SIZE[tall ? 'tall' : 'wide']
    const filter = nextId('ink')
    const face = font ? `@font-face{font-family:Satoshi;src:url(${font});font-weight:300 900}` : ''
    const css = font ? `<style>${face}${MARK_CSS}</style>` : ''
    return svg(
      w,
      h,
      `<defs>${INK_FILTER(filter)}</defs>${css}${body(f, tall, filter, dark)}`,
      `width="${n1(w)}" height="${n1(h)}"${dark ? ` style="${NIGHT_VARS}"` : ''} font-family="Satoshi, 'PingFang SC', 'Noto Sans SC', 'Microsoft YaHei', sans-serif"`
    )
  }
  return { cardSvg, story }
}
