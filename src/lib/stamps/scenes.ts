/**
 * Twelve month scenes. The things drawn ARE the visitors: on a month stamp one
 * thing is PER visitors, placed left to right on the day they came; on a
 * friend's card one thing is one visitor of that single day.
 *
 * Classes that start with `m-` mark what moves while a month is pointed at; the
 * motion itself is in stamps.css. Every visitor sits in its own `m-u` group.
 */
import { at, cloud, dots, fillSky, hill, mix, n1, night, PAPER, pickc, pine, rng } from './draw'
import type { Guest, KeepOut, Rng, Scene, SceneOpts, SiteStats, Spot, Zone } from './types'

export const PER = 20
/** Picture size inside a stamp, and the stamp itself. */
export const PW = 320
export const PH = 212
export const SW = 348
export const SH = 292

const SKIN = ['#f2c19b', '#d99b6c', '#8d5a3b', '#f6d2b5'],
  BR = ['#fe6a4a', '#2d3272', '#ffbf3c', '#14806a', '#6fb9ec', '#ffffff', '#7446b8']
export const person = (r: Rng, c: string) =>
  `<path d="M-3 0V-6.500A3 3 0 0 1 3-6.500V0Z" fill="${c}"/><circle cy="-11" r="2.500" fill="${pickc(r, SKIN)}"/><path d="M-2.500-11.500A2.500 2.500 0 0 1 2.500-11.500Z" fill="#2b2340"/>`
export const parasol = (R: number, a: string, b: string) => {
  let d = ''
  for (let i = 0; i < 8; i += 2) {
    const p = (k: number) => `${n1(R * Math.cos(k * 0.7854))} ${n1(R * Math.sin(k * 0.7854))}`
    d += `M0 0L${p(i)}A${R} ${R} 0 0 1 ${p(i + 1)}Z`
  }
  return `<ellipse cx="${n1(R * 0.3)}" cy="${n1(R * 0.36)}" rx="${R}" ry="${R}" fill="#8a4b12" opacity=".22"/><circle r="${R}" fill="${a}"/><path d="${d}" fill="${b}"/><circle r="${n1(R * 0.16)}" fill="#fff"/>`
}
export const balloon = (a: string, b: string, c: string) =>
  `<path d="M0-18C6.500-18 10-13.500 10-8.500 10-3 4-.5 2.500 3.500H-2.500C-4-.5-10-3-10-8.500-10-13.500-6.500-18 0-18Z" fill="${a}"/><path d="M0-18C4-14 5-4 1.500 3.500H-1.500C-5-4-4-14 0-18Z" fill="${b}"/><path d="M-2.200 3.500-1.600 6.500M2.200 3.500 1.600 6.500" stroke="${c}" stroke-width=".7"/><rect x="-2.300" y="6.500" width="4.600" height="3.600" rx=".8" fill="${c}"/>`
export const lantern = (g: string) =>
  `<ellipse rx="11" ry="12" fill="#ffb347" opacity=".16"/><path d="M-4.500-7Q0-9.500 4.500-7L5.500 4Q0 6-5.500 4Z" fill="${g}"/><path d="M-5.500 4Q0 6 5.500 4L5 5.500Q0 7.300-5 5.500Z" fill="#c8481c"/><ellipse cy="2" rx="3" ry="2.600" fill="#fff3c4"/>`
export const kite = (a: string, b: string) =>
  `<path d="M0 8C4 12-3 15 1 20S-1 26 1 29" fill="none" stroke="${a}" stroke-width="1.100"/><path d="M0-9 7-1 0 9-7-1Z" fill="${a}"/><path d="M0-9 7-1H0ZM0 9-7-1H0Z" fill="${b}"/>`
export const tulip = (c: string, c2: string) =>
  `<path d="M0 0V-9" stroke="#1f7a4d" stroke-width="1.500"/><path d="M0-1C-4-2-5-5-5-7-2-6 0-4 0-1ZM0-1C4-2 4.500-4 4.500-6 2-5.500 0-4 0-1Z" fill="#2f9a5f"/><path d="M-4-15-1.700-12.500 0-16 1.700-12.500 4-15V-10.500A4 4 0 0 1-4-10.500Z" fill="${c}"/><path d="M-1.700-12.500 0-16 1.700-12.500 1.500-7.500H-1.500Z" fill="${c2}"/>`
export const umbrella = (r: Rng, c: string) =>
  `<ellipse cy="1.500" rx="8" ry="1.800" fill="#fff" opacity=".4"/>${person(r, pickc(r, ['#2d3272', '#3c5a6b', '#55607f']))}<path d="M0-9V-19" stroke="#23285c" stroke-width=".9"/><path d="M-9-13A9 8.500 0 0 1 9-13Q6.700-15 4.500-13 2.200-15 0-13-2.200-15-4.500-13-6.700-15-9-13Z" fill="${c}"/>`
export const fan = (r: Rng) => {
  const c = pickc(r, ['#2d3272', '#fe6a4a', '#14806a', '#ffbf3c', '#6fb9ec', '#5c2a5c', '#fff1df']),
    up = r() < 0.16
  return `${up ? `<path d="M3.500-5 6-13M-3.500-5-6-13" stroke="${c}" stroke-width="2" stroke-linecap="round"/>` : ''}<path d="M-5.200 4V-1.500A5.200 4.600 0 0 1 5.200-1.500V4Z" fill="${c}"/><circle cy="-7" r="3.100" fill="${pickc(r, ['#2b2340', '#5b3522', '#1d1830', '#8a5a30', '#d0a060'])}"/>`
}
export const skater = (r: Rng, c: string) =>
  `<path d="M-15 3C-10 6-4 5 2 1.500" fill="none" stroke="#fff" stroke-width="1"/><path d="M-4 1 0-4 4 1" stroke="#23285c" stroke-width="1.700" fill="none" stroke-linecap="round"/><path d="M-2.800-3.500-1-9.500H3L2.500-3.500Z" fill="${c}"/><path d="M-1-8-6-6M3-8 7-10" stroke="${c}" stroke-width="1.700" stroke-linecap="round"/><path d="M-1.500-9.700H3.500" stroke="#fff" stroke-width="1.500"/><circle cx="1.500" cy="-12.300" r="2.400" fill="${pickc(r, SKIN)}"/><path d="M-.9-12.600A2.400 2.400 0 0 1 3.900-12.600Z" fill="${c}"/>`
// best-candidate scatter: evenly crowded, never clumpy; `ex` are keep-outs for type and the hero
function scatter(n: number, r: Rng, z: Zone, xs: number[] | null, ex: KeepOut[] = []): Spot[] {
  const P: Spot[] = [],
    out = (x: number, y: number) =>
      ex.some((e) =>
        'r' in e
          ? (x - e.x) ** 2 + (y - e.y) ** 2 < e.r ** 2
          : x > e.x0 && x < e.x1 && y > e.y0 && y < e.y1
      ) || (z.in ? !z.in(x, y) : false)
  for (let i = 0; i < n; i++) {
    let b: Spot | null = null,
      bd = -1,
      ok = 0
    for (let k = 0; k < 400 && ok < 14; k++) {
      const wide = k > 120 ? 4 : 1,
        x = xs
          ? Math.max(z.x0, Math.min(z.x1, xs[i] + (r() - 0.5) * z.dw * wide))
          : mix(z.x0, z.x1, r()),
        y = mix(z.y0, z.y1, r())
      if (out(x, y)) continue
      ok++
      let d = 1e9
      for (const p of P) {
        const q = (p.x - x) ** 2 + (p.y - y) ** 2
        if (q < d) d = q
      }
      if (d > bd) {
        bd = d
        b = { x, y, i, s: 1, d: 0 }
      }
    }
    if (b) P.push(b)
  }
  return P
}
/** An avatar in a ring of its owner's colour. */
const medal = (g: Guest, s = 1) =>
  `<g transform="scale(${s})"><circle r="29.500" fill="${g.a}"/><circle r="27" fill="#fff"/>${g.face}</g>`
/** The string of flags between two people, in both their colours. */
const bunting = (pair: NonNullable<SceneOpts['pair']>, size: number, tie: string) => {
  const [p, q] = pair
  const sag = 46 * size
  const cx = (p.x + q.x) / 2
  const cy = (p.y + q.y) / 2 + sag
  const at2 = (t: number) => [
    (1 - t) ** 2 * p.x + 2 * t * (1 - t) * cx + t * t * q.x,
    (1 - t) ** 2 * p.y + 2 * t * (1 - t) * cy + t * t * q.y
  ]
  const flags = [0.26, 0.34, 0.42, 0.5, 0.58, 0.66, 0.74].map((t, i) => {
    const [x, y] = at2(t)
    const turn = (Math.atan2(at2(t + 0.01)[1] - y, at2(t + 0.01)[0] - x) * 180) / Math.PI
    const g = (i % 2 ? q : p).guest
    return at(x, y, size, `<path d="M-7 0H7L0 13Z" fill="${g.a}"/>`, turn)
  })
  return `<path d="M${n1(p.x)} ${n1(p.y)}Q${n1(cx)} ${n1(cy)} ${n1(q.x)} ${n1(q.y)}" fill="none" stroke="${tie}" stroke-width="${n1(1.5 * size)}"/>${flags.join('')}`
}

export const SCENES: Record<string, Scene> = {
  '2026-01': {
    night: { k: 0.45 },
    word: '',
    us: ['站在雪夜的路灯下', ''],
    deep: '#2a3070',
    tx: '#fff',
    bg: (W, H, r) =>
      fillSky(W, H, ['#1b2158', '#6470c2']) +
      dots(40, W, H * 0.55, r, '#fff', 0.4, 1.2) +
      `<circle cx="${W * 0.78}" cy="${H * 0.2}" r="15" fill="#f4f1dc"/>` +
      hill(W, H * 0.7, 5, { f: 1, o: 1 }, '#a9b4e6', H) +
      hill(W, H * 0.79, 4, { f: 1.4, o: 3 }, '#eef3ff', H) +
      pine(W * 0.12, H * 0.8, 1.3) +
      pine(W * 0.2, H * 0.83, 0.9) +
      `<path d="M${W * 0.6} ${H * 0.87}v-52" stroke="#2d3272" stroke-width="3"/><path d="M${W * 0.6 - 6} ${H * 0.87 - 52}h12l-2-10h-8Z" fill="#ffe9a8"/><circle class="m-glow" cx="${W * 0.6}" cy="${H * 0.87 - 56}" r="30" fill="#ffe9a8" opacity=".16"/><ellipse cx="${W * 0.6}" cy="${H * 0.89}" rx="44" ry="8" fill="#fff3c9" opacity=".8"/><path d="M${W * 0.66} ${H * 0.88}v-9h34v9M${W * 0.66} ${H * 0.88 - 9}v-11h34v11" fill="none" stroke="#2d3272" stroke-width="3"/>`,
    fall: 0,
    fg: (W, H, r) => dots(60, W, H, r, '#fff', 0.8, 1.9)
  },
  '2026-02': {
    night: { lit: { '#fff3d8': '#f6efd2', '#fff0cf': '#aab0d8' }, stars: 0.42 },
    word: '个走来的人',
    us: ['在雪地上拉起了彩旗', '走过来的'],
    deep: '#5a8fc4',
    tx: '#2d3272',
    bg: (W, H) => {
      const x = (10.5 / 28) * W
      return (
        fillSky(W, H, ['#86bdec', '#ffd3c2']) +
        `<circle cx="${W * 0.72}" cy="${H * 0.6}" r="40" fill="#fff0cf" opacity=".45"/><circle cx="${W * 0.72}" cy="${H * 0.6}" r="27" fill="#fff3d8"/>` +
        hill(W, H * 0.54, 9, { f: 1.6, o: 0.4 }, '#c4d4ee', H) +
        hill(W, H * 0.66, 2, { f: 1, o: 2 }, '#f1f6fd', H) +
        `<path d="M${x} ${H * 0.72}v-58M${x - 11} ${H * 0.72}L${x} ${H * 0.72 - 36}L${x + 11} ${H * 0.72}" stroke="#2d3272" stroke-width="2.400" fill="none"/><path class="m-flag" d="M${x} ${H * 0.72 - 58}h27l-6 8 6 8h-27Z" fill="#fe6a4a"/>`
      )
    },
    zone: (W, H) => ({ y0: H * 0.78, y1: H * 0.9 }),
    s: 1.5,
    u: (p, r) =>
      `<path d="M-2 0-26 5-25 7 2 0Z" fill="#2d3272" opacity=".18"/>${person(r, p.i % 2 ? '#2d3272' : '#fe6a4a')}`
  },
  '2026-03': {
    night: { lit: { '#dff5ee': '#ffd98a' } },
    word: '把雨伞',
    us: ['在雨里拉起了彩旗', '底下'],
    deep: '#14806a',
    tx: '#0b4a40',
    bg: (W, H, r) => {
      let b = ''
      for (let x = -4; x < W; ) {
        const w = 24 + r() * 26,
          h = H * (0.2 + r() * 0.26)
        b += `<rect x="${n1(x)}" y="${n1(H * 0.5 - h)}" width="${n1(w)}" height="${n1(h + 2)}" fill="${r() < 0.5 ? '#84c5b8' : '#93d0c3'}"/>`
        for (let yy = H * 0.5 - h + 8; yy < H * 0.5 - 8; yy += 11)
          for (let xx = x + 6; xx < x + w - 6; xx += 9)
            b += `<rect x="${n1(xx)}" y="${n1(yy)}" width="3.500" height="5" fill="#dff5ee" opacity="${r() < 0.4 ? 0.9 : 0.35}"/>`
        x += w + 2
      }
      return (
        fillSky(W, H, ['#5fa89e', '#d4f0e7'], H * 0.52) +
        b +
        `<rect y="${H * 0.5}" width="${W}" height="${H * 0.5}" fill="#b5ded3"/><path d="M0 ${H * 0.5}H${W}V${H * 0.55}H0Z" fill="#8fc7ba"/>` +
        Array.from(
          { length: 8 },
          () =>
            `<ellipse class="m-puddle" cx="${n1(r() * W)}" cy="${n1(H * (0.62 + r() * 0.34))}" rx="${n1(14 + r() * 18)}" ry="3.500" fill="#e8f8f3" opacity=".8"/>`
        ).join('') +
        cloud(W * 0.26, H * 0.13, 1.4, '#e9f6f2') +
        cloud(W * 0.7, H * 0.1, 1.7, '#f6fcfa')
      )
    },
    zone: (W, H) => ({ y0: H * 0.64, y1: H * 0.96 }),
    s: 1.35,
    u: (p, r) => umbrella(r, pickc(r, ['#fe6a4a', '#ffbf3c', '#2d3272', '#fff', '#6fb9ec'])),
    fall: -3.5 / 11,
    fg: (W, H, r) =>
      `<g stroke="#fff" stroke-width="1" opacity=".6" stroke-linecap="round">${Array.from({ length: 70 }, () => `<path d="M${n1(r() * W)} ${n1(r() * H)}l-3.500 11"/>`).join('')}</g>`
  },
  '2026-04': {
    night: { stars: 0.6 },
    word: '只风筝',
    us: ['是最大的两只风筝', '旁边'],
    deep: '#2f7fc2',
    tx: '#12365f',
    bg: (W, H) =>
      fillSky(W, H, ['#4fa5e6', '#dcf2ff']) +
      cloud(W * 0.2, H * 0.24, 1.5, '#fff', 0.85) +
      cloud(W * 0.82, H * 0.4, 1.9, '#fff', 0.8) +
      cloud(W * 0.5, H * 0.6, 1.2, '#fff', 0.7) +
      hill(W, H * 0.86, 7, { f: 1.1, o: 0.5 }, '#9adba4', H) +
      hill(W, H * 0.93, 5, { f: 1.5, o: 2.5 }, '#5cbd86', H),
    zone: (W, H) => ({ y0: H * 0.07, y1: H * 0.7 }),
    s: 1.25,
    u: (p, r) => {
      const a = pickc(r, ['#fe6a4a', '#ffbf3c', '#fff', '#2d3272', '#14806a']),
        b = a == '#fff' ? '#fe6a4a' : a == '#ffbf3c' ? '#fe6a4a' : '#fff3d8'
      return kite(a, b)
    },
    rot: 22,
    line: (p, W, H) =>
      `<path d="M${n1(p.x)} ${n1(p.y)}Q${n1(p.x - 6)} ${n1(mix(p.y, H * 0.9, 0.6))} ${n1(p.x - 26)} ${n1(H * 0.9)}" fill="none" stroke="#fff" stroke-width=".6" opacity=".75"/>`,
    hero: (g) =>
      `<g transform="rotate(9)"><path d="M0 58C14 70-10 80 4 94S-6 112 4 124" fill="none" stroke="${g.a}" stroke-width="3"/><path d="M-5 74l12 6v-9ZM-4 96l12 5v-9Z" fill="${g.b}"/><path d="M0-62 50-4 0 64-50-4Z" fill="${g.a}"/><path d="M0-62 50-4H0ZM0 64-50-4H0Z" fill="${g.b}"/></g>${medal(g)}`
  },
  '2026-05': {
    night: {
      lit: { '#fe8a5f': '#f6efd2', '#ffc748': '#222a63', '#fff1c9': '#6f70aa' },
      stars: 0.26
    },
    word: '朵郁金香',
    us: ['是最高的两朵郁金香', '旁边'],
    deep: '#d98a1c',
    tx: '#4b3300',
    hz: 0.36,
    bg: (W, H, r, o) => {
      const h = H * (o.hz ?? 0),
        wx = W * (o.card ? 0.86 : 0.8)
      return (
        fillSky(W, H, ['#ffc748', '#fff1c9'], h + 4) +
        `<circle cx="${W * 0.3}" cy="${h * 0.62}" r="${o.card ? 0 : 20}" fill="#fe8a5f"/>` +
        cloud(W * 0.58, h * 0.35, o.card ? 0 : 1.1) +
        hill(W, h - 3, 4, { f: 1.3, o: 1 }, '#b9d98a', H) +
        `<g transform="translate(${wx} ${h + 6})"><path d="M-9 0-6-36H6L9 0Z" fill="#fff8ea"/><path d="M-7-36 0-45 7-36Z" fill="#b4431f"/><g stroke="#4b3300" stroke-width="2" transform="translate(0 -36) rotate(24)"><g class="m-mill"><path d="M0-26V26M-26 0H26"/><path d="M2-25h6v18h-6ZM-2 25h-6V7h6ZM25 2v6H7V2ZM-25-2v-6H-7v6Z" fill="#fff" stroke-width=".8"/></g></g></g><rect y="${h + 5}" width="${W}" height="${H - h}" fill="#7cc98a"/>` +
        Array.from(
          { length: 9 },
          (_, i) =>
            `<path d="M0 ${n1(h + 9 + (i * i * (H - h)) / 74)}Q${W / 2} ${n1(h + 5 + (i * i * (H - h)) / 74)} ${W} ${n1(h + 9 + (i * i * (H - h)) / 74)}" fill="none" stroke="#5fb274" stroke-width="${n1(1 + i * 0.7)}"/>`
        ).join('')
      )
    },
    zone: (W, H, o) => ({ y0: H * (o.hz ?? 0) + 20, y1: H * 0.985 }),
    s: 1.15,
    size: (p, z) => mix(0.62, 1.5, (p.y - z.y0) / (z.y1 - z.y0)),
    u: (p, r) => {
      const c = pickc<[string, string]>(r, [
        ['#fe6a4a', '#ff9179'],
        ['#e8385c', '#ff6d86'],
        ['#ffffff', '#ffe3ea'],
        ['#ffbf3c', '#ffdc8a'],
        ['#7446b8', '#9c74d8'],
        ['#fe6a4a', '#ff9179']
      ])
      return tulip(...c)
    },
    hero: (g) =>
      `<g transform="translate(0 72)"><path d="M0 130V-30" stroke="#1f7a4d" stroke-width="7"/><path d="M0 86C-30 80-38 54-38 38-16 46 0 62 0 86ZM0 90C28 84 34 64 34 50 14 56 0 68 0 90Z" fill="#2f9a5f"/><path d="M-46-118-20-92 0-128 20-92 46-118V-70A46 46 0 0 1-46-70Z" fill="${g.a}"/><path d="M-20-92 0-128 20-92 18-30H-18Z" fill="${g.b}"/></g>${medal(g)}`
  },
  '2026-06': {
    night: { lit: { '#ffbf3c': '#f6efd2' }, stars: 0.5 },
    word: '个热气球',
    us: ['坐着最大的两个热气球', '旁边'],
    deep: '#1c8ba3',
    tx: '#0a3e4e',
    bg: (W, H) =>
      fillSky(W, H, ['#4db8d4', '#c5ebe6', '#ffdcb5']) +
      `<circle cx="${W * 0.82}" cy="${H * 0.72}" r="24" fill="#ffbf3c"/>` +
      hill(W, H * 0.82, 9, { f: 1.2, o: 2 }, '#a5dcc0', H) +
      hill(W, H * 0.9, 6, { f: 1.7, o: 0.5 }, '#3fa384', H),
    zone: (W, H) => ({ y0: H * 0.09, y1: H * 0.86 }),
    s: 0.86,
    size: (p, z, r) => 0.62 + r() * 0.7,
    sort: 'size',
    u: (p, r) => {
      const k = pickc<[string, string]>(r, [
        ['#fe6a4a', '#fff3e6'],
        ['#ffbf3c', '#fe6a4a'],
        ['#2d3272', '#6fb9ec'],
        ['#fff', '#fe6a4a'],
        ['#14806a', '#d6f3ea'],
        ['#7446b8', '#e0ceff']
      ])
      return balloon(...k, '#5b3522')
    },
    hero: (g) =>
      `<g transform="translate(0 44) scale(5)">${balloon(g.a, g.b, '#5b3522')}</g>${medal(g)}`
  },
  '2026-07': {
    night: {},
    word: '把阳伞',
    us: ['撑着沙滩上最大的两把阳伞', '旁边'],
    deep: '#d8492f',
    tx: '#fff',
    hz: 0.17,
    bg: (W, H, r, o) => {
      const h = H * (o.hz ?? 0),
        w = (k: number) =>
          `M0 0H${W}V${n1(h + k)}${Array.from({ length: 8 }, (_, i) => `q${-W / 32} ${i % 2 ? 5 : -5} ${-W / 16} 0t${-W / 16} 0`).join('')}Z`
      return (
        `<rect width="${W}" height="${H}" fill="#ffdda0"/><path class="m-foam" d="${w(13)}" fill="#f3c987"/><path class="m-foam" d="${w(8)}" fill="#fff"/><path class="m-tide" d="${w(4)}" fill="#3fb4d2"/><rect width="${W}" height="${n1(h * 0.55)}" fill="#2595bb"/>` +
        Array.from(
          { length: o.card ? 16 : 8 },
          () =>
            `<path class="m-ripple" d="M${n1(r() * W)} ${n1(4 + r() * h * 0.8)}q4-3 8 0t8 0" fill="none" stroke="#fff" opacity=".5"/>`
        ).join('') +
        at(
          W * 0.86,
          h * 0.62,
          o.card ? 1.6 : 1,
          '<g class="m-boat"><path d="M-9 0H9L6 4H-6Z" fill="#fff"/><path d="M0-1V-17L9-2Z" fill="#fe6a4a"/><path d="M-1-1V-13L-7-2Z" fill="#fff"/></g>'
        )
      )
    },
    zone: (W, H, o) => ({ y0: H * (o.hz ?? 0) + 20, y1: H * 0.975 }),
    s: 1,
    u: (p, r) =>
      parasol(
        5.6,
        ...pickc<[string, string]>(r, [
          ['#fff', '#fe6a4a'],
          ['#fff', '#fe6a4a'],
          ['#fff', '#d8304f'],
          ['#ffbf3c', '#fff'],
          ['#fff', '#2d3272'],
          ['#fff', '#14a0a0'],
          ['#fe6a4a', '#ffbf3c']
        ])
      ),
    hero: (g) => `<g transform="rotate(11)">${parasol(56, '#fff', g.a)}</g>${medal(g)}`
  },
  '2026-08': {
    night: { k: 0.15 },
    word: '颗流星',
    us: ['是最亮的两颗流星', '身后'],
    deep: '#3b2f86',
    tx: '#fff',
    bg: (W, H, r) =>
      fillSky(W, H, ['#211a58', '#6f4aa5', '#f49aa6']) +
      dots(50, W, H * 0.6, r, '#fff', 0.4, 1) +
      hill(W, H * 0.74, 13, { f: 1.5, o: 1.1 }, '#6a4487', H) +
      hill(W, H * 0.83, 8, { f: 1.1, o: 3 }, '#3b2766', H) +
      `<rect y="${H * 0.9}" width="${W}" height="${H * 0.1}" fill="#8f5f9f"/><path d="M0 ${H * 0.9}H${W}" stroke="#f7b3b3" stroke-width="1.500"/>` +
      pine(W * 0.07, H * 0.95, 1.3, '#1d1440', '#1d1440') +
      pine(W * 0.13, H * 0.97, 1, '#1d1440', '#1d1440') +
      pine(W * 0.94, H * 0.95, 1.4, '#1d1440', '#1d1440'),
    zone: (W, H) => ({ y0: H * 0.04, y1: H * 0.72 }),
    s: 1,
    size: (p, z, r) => 0.75 + r() * 0.65,
    u: (p, r) => {
      const c = pickc(r, ['#fff', '#fff', '#ffe9a8', '#c9f5e6'])
      return `<path d="M-1 .3 17-9.500-.2 1.500Z" fill="${c}" opacity=".7"/><circle r="1.500" fill="${c}"/>`
    },
    hero: (g) =>
      `<path d="M-20 20L112-92V-62L14 26Z" fill="${g.b}" opacity=".42"/><path d="M-10-20L112-82V-72L20 12Z" fill="#fff" opacity=".55"/><circle r="46" fill="${g.b}" opacity=".3"/><circle r="37" fill="${g.b}"/>${medal(g)}`
  },
  '2026-09': {
    night: { k: 0 },
    word: '盏天灯',
    us: ['是最大的两盏天灯', '旁边'],
    deep: '#0f4c5e',
    tx: '#fff',
    bg: (W, H, r, o) => {
      const mx = W * (o.card ? 0.8 : 0.74),
        my = H * (o.card ? 0.5 : 0.34)
      return (
        fillSky(W, H, ['#06233a', '#1d6573', '#5aa8a6']) +
        dots(34, W, H * 0.6, r, '#fff', 0.4, 1) +
        `<circle cx="${mx}" cy="${my}" r="52" fill="#fff3cf" opacity=".14"/><circle cx="${mx}" cy="${my}" r="37" fill="#fdf0c6"/><circle cx="${mx - 10}" cy="${my - 8}" r="7" fill="#f3e2ac"/><circle cx="${mx + 12}" cy="${my + 9}" r="5" fill="#f3e2ac"/>` +
        hill(W, H * 0.8, 7, { f: 1.4, o: 1.6 }, '#12485a', H) +
        `<rect y="${H * 0.87}" width="${W}" height="${H * 0.13}" fill="#0c3b4e"/>` +
        Array.from(
          { length: 22 },
          () =>
            `<path class="m-glint" d="M${n1(r() * W)} ${n1(H * (0.89 + r() * 0.09))}h${n1(4 + r() * 9)}" stroke="#ffc46b" stroke-width="1.300" opacity="${(0.3 + r() * 0.5).toFixed(2)}" stroke-linecap="round"/>`
        ).join('')
      )
    },
    zone: (W, H, o) => {
      const mx = W * (o.card ? 0.8 : 0.74),
        my = H * (o.card ? 0.5 : 0.34)
      return { y0: H * 0.07, y1: H * 0.82, in: (x, y) => (x - mx) ** 2 + (y - my) ** 2 > 42 ** 2 }
    },
    s: 1,
    size: (p, z, r) => 0.6 + r() * 0.62,
    sort: 'size',
    u: (p, r) => lantern(pickc(r, ['#ff9b4a', '#ffb35c', '#ff8438', '#ffc678'])),
    hero: (g) =>
      `<circle r="78" fill="#ffb347" opacity=".2"/><g transform="translate(0 14) scale(7)"><path d="M-6.500-8.500Q0-11.500 6.500-8.500L7.600 5Q0 7.600-7.600 5Z" fill="${g.a}"/><path d="M-2.500-9.800Q0-10.200 2.500-9.800L3 6.200Q0 6.700-3 6.200Z" fill="${g.b}"/><path d="M-7.600 5Q0 7.600 7.600 5L7 7Q0 9.600-7 7Z" fill="#c8481c"/></g>${medal(g)}`
  },
  '2026-10': {
    night: { k: 0.3 },
    word: '位观众',
    us: ['同框上了大屏幕', '台下'],
    deep: '#a8430f',
    tx: '#fff3df',
    hz: 0.5,
    bg: (W, H, r, o) => {
      const sx = o.sx ?? W / 2,
        sy = o.sy ?? H * 0.27,
        k = o.sk ?? 1
      return (
        fillSky(W, H, ['#5a1f10', '#c25a1e', '#f7a24a']) +
        `<g fill="#ffe3a0" opacity=".2"><path class="m-beam" style="transform-origin:${n1(W * 0.06)}px 0" d="M${W * 0.06} 0 ${sx - 70 * k} ${sy + 44 * k}H${sx + 20 * k}Z"/><path class="m-beam" style="transform-origin:${n1(W * 0.94)}px 0" d="M${W * 0.94} 0 ${sx - 20 * k} ${sy + 44 * k}H${sx + 70 * k}Z"/></g>` +
        (o.card
          ? ''
          : `<path d="M0 6C${W * 0.25} 30 ${W * 0.75} 30 ${W} 6" fill="none" stroke="#ffe3c0"/>${Array.from(
              { length: 15 },
              (_, i) => {
                const t = (i + 0.5) / 15,
                  x = t * W,
                  y = 6 + 72 * t * (1 - t) * 1
                return `<path class="m-pennant" d="M${n1(x - 6)} ${n1(y)}h12l-6 12Z" fill="${BR[i % 6]}"/>`
              }
            ).join('')}`) +
        `<g transform="translate(${sx} ${sy}) scale(${k})"><rect x="-64" y="-33" width="128" height="74" rx="5" fill="#2b1330"/><rect x="-58" y="-27" width="116" height="62" rx="2" fill="${o.card ? PAPER : '#2d3272'}"/>${o.card ? '' : '<path d="M-40-14-28-5-40 4M-22 6H-6" stroke="#7fe3c4" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M18-15h24v10a12 12 0 0 1-24 0ZM18-12h-7c0 8 3 11 8 12M42-12h7c0 8-3 11-8 12" fill="#ffbf3c" stroke="#ffbf3c" stroke-width="2.400" fill-opacity="1"/><path d="M30 5v9M21 18h18" stroke="#ffbf3c" stroke-width="5"/>'}<path d="M-84 50H84L96 62H-96Z" fill="#7a2c12"/><path d="M-96 62H96V68H-96Z" fill="#4a1809"/></g>`
      )
    },
    zone: (W, H, o) => ({ y0: H * (o.hz ?? 0) + (o.card ? 12 : 12), y1: H * 0.975 }),
    s: 1,
    size: (p, z) => mix(0.82, 1.2, (p.y - z.y0) / (z.y1 - z.y0)),
    u: (p, r) => fan(r),
    hero: (g) => medal(g)
  },
  '2026-11': {
    night: { k: 0.4 },
    word: '扇亮着的窗',
    us: ['挂在城市的夜空里', '底下亮着灯的'],
    deep: '#33475f',
    tx: '#fff',
    bg: (W, H) =>
      fillSky(W, H, ['#3a4d70', '#8fa3c0', '#dbe3ee']) +
      `<circle cx="${W * 0.2}" cy="${H * 0.22}" r="15" fill="#f5f1dd" opacity=".9"/>` +
      Array.from(
        { length: 13 },
        (_, i) =>
          `<rect x="${n1((i * W) / 12 - 8)}" y="${n1(H * (0.34 + ((i * 37) % 17) / 60))}" width="${n1(W / 13)}" height="${H}" fill="#8497b3"/>`
      ).join(''),
    city: 1,
    s: 1,
    fg: (W, H) =>
      `<g fill="#e9eff6" opacity=".34"><rect class="m-fog" x="-10" y="${H * 0.5}" width="${W * 0.55}" height="9" rx="4.500"/><rect class="m-fog" x="${W * 0.5}" y="${H * 0.64}" width="${W * 0.6}" height="10" rx="5"/><rect class="m-fog" x="${W * 0.1}" y="${H * 0.8}" width="${W * 0.5}" height="8" rx="4"/></g>`
  },
  '2026-12': {
    night: { k: 0.5 },
    word: '位溜冰的人',
    us: ['在冰面上碰了头', '旁边'],
    deep: '#2c2f7a',
    tx: '#fff',
    hz: 0.36,
    bg: (W, H, r, o) => {
      const h = H * (o.hz ?? 0)
      return (
        fillSky(W, H, ['#10143f', '#4b469b'], h + 12) +
        dots(28, W, h, r, '#fff', 0.4, 1.1) +
        `<g fill="none" stroke-linecap="round" opacity=".5"><path class="m-aurora" d="M${W * 0.2} ${h * 0.62}C${W * 0.4} ${h * 0.1} ${W * 0.6} ${h * 0.95} ${W * 1.02} ${h * 0.3}" stroke="#7fe3c4" stroke-width="12"/><path class="m-aurora" d="M${W * 0.3} ${h * 0.82}C${W * 0.5} ${h * 0.4} ${W * 0.7} ${h * 1.05} ${W * 1.02} ${h * 0.58}" stroke="#6fb9ec" stroke-width="7"/></g>` +
        hill(W, h, 5, { f: 1.2, o: 1 }, '#8f9be0', H) +
        `<rect y="${h + 8}" width="${W}" height="${H - h}" fill="#eaf1ff"/>` +
        Array.from({ length: 15 }, (_, i) =>
          pine((W * (i + 0.3)) / 14.5, h + 14 + ((i * 31) % 9), 0.8 + ((i * 17) % 7) / 12)
        ).join('') +
        `<ellipse cx="${W / 2}" cy="${mix(h + 14, H, 0.54)}" rx="${W * 0.5}" ry="${(H - h - 14) * 0.45}" fill="#fff"/><ellipse cx="${W / 2}" cy="${mix(h + 14, H, 0.54)}" rx="${W * 0.485}" ry="${(H - h - 14) * 0.42}" fill="#b5d7f5"/>` +
        Array.from(
          { length: 16 },
          () =>
            `<path d="M${n1(W * (0.15 + r() * 0.7))} ${n1(mix(h + 30, H - 18, r()))}q${n1(8 + r() * 16)} ${n1(-5 + r() * 10)} ${n1(20 + r() * 26)} 0" fill="none" stroke="#fff" opacity=".75"/>`
        ).join('')
      )
    },
    zone: (W, H, o) => {
      const h = H * (o.hz ?? 0),
        cy = mix(h + 14, H, 0.54),
        ry = (H - h - 14) * 0.42
      return {
        y0: cy - ry + 12,
        y1: cy + ry - 2,
        x0: W * 0.06,
        x1: W * 0.94,
        in: (x, y) => ((x - W / 2) / (W * 0.47)) ** 2 + ((y - 4 - cy) / (ry - 4)) ** 2 < 1
      }
    },
    s: 1,
    u: (p, r) =>
      skater(r, pickc(r, ['#fe6a4a', '#2d3272', '#14806a', '#d8304f', '#7446b8', '#ffbf3c'])),
    fall: 0,
    fg: (W, H, r) => dots(46, W, H, r, '#fff', 0.7, 1.8),
    hero: (g) =>
      `<ellipse cy="4" rx="42" ry="35" fill="#d9ecfc"/><ellipse cy="4" rx="42" ry="35" fill="none" stroke="#fff" stroke-width="2.500"/>${medal(g)}`
  }
}
// before analytics existed there is nobody to count, so the first friend walks in alone
SCENES.solo = {
  ...SCENES['2026-01'],
  word: '个人',
  us: ['在雪夜里各提着一盏灯', ''],
  deep: '#2a3070',
  tx: '#fff',
  zone: (W, H) => ({ y0: H * 0.88, y1: H * 0.93 }),
  s: 2.1,
  u: (p, r) => person(r, '#fe6a4a'),
  bg: (W, H, r) =>
    fillSky(W, H, ['#1b2158', '#6470c2']) +
    dots(60, W, H * 0.6, r, '#fff', 0.4, 1.3) +
    hill(W, H * 0.76, 7, { f: 1, o: 1 }, '#a9b4e6', H) +
    hill(W, H * 0.84, 5, { f: 1.4, o: 3 }, '#eef3ff', H) +
    pine(W * 0.1, H * 0.86, 1.7) +
    pine(W * 0.2, H * 0.9, 1.2) +
    pine(W * 0.92, H * 0.87, 1.5),
  hero: (g) =>
    `<circle r="62" fill="#fff3cf" opacity=".12"/><circle r="48" fill="#fff3cf" opacity=".22"/><circle r="37" fill="#fdf0c6"/>${medal(g)}`
}

export const daysIn = (m: string) => new Date(+m.slice(0, 4), +m.slice(5), 0).getDate()
export const unitCount = (stats: SiteStats, m: string) =>
  Math.round((stats.months[m]?.[0] ?? 0) / PER)
/** x of a day inside a month picture; the day strip below the picture uses it too. */
export const dayX = (day: number, total: number, W = PW) => 14 + ((day - 0.5) / total) * (W - 28)

/** Which day each drawn thing stands for: walk the month's cumulative visitors. */
export function unitDays(stats: SiteStats, m: string): number[] {
  const n = unitCount(stats, m)
  const v = stats.days.filter((d) => d[0].startsWith(m))
  const total = v.reduce((a, d) => a + d[1], 0)
  const out: number[] = []
  let j = 0
  let c = v[0]?.[1] ?? 0
  for (let i = 0; i < n; i++) {
    const goal = ((i + 0.5) * total) / n
    while (c < goal && j < v.length - 1) c += v[++j][1]
    out.push(+v[j][0].slice(8))
  }
  return out
}

/** November: each lit window is a visitor. */
function city(W: number, H: number, r: Rng, xs: number[], card?: boolean): [string, Spot[]] {
  const cells: { x: number; y: number; on: boolean }[] = []
  let g = ''
  for (let x = -6; x < W; ) {
    const w = 26 + Math.floor(r() * 4) * 8
    const h = H * (card ? 0.3 + r() * 0.28 : 0.36 + r() * 0.4)
    g += `<rect x="${n1(x)}" y="${n1(H - h)}" width="${w}" height="${n1(h)}" fill="${pickc(r, ['#22304a', '#2a3a57', '#1c2940'])}"/>`
    for (let y = H - h + 7; y < H - 8; y += 9)
      for (let c = x + 5; c < x + w - 5; c += 7.6)
        if (c > 1 && c < W - 4) cells.push({ x: c, y, on: false })
    x += w + 2
  }
  const lit: Spot[] = []
  xs.forEach((X, i) => {
    let best: (typeof cells)[number] | null = null
    let bd = 1e9
    for (const c of cells) {
      if (c.on) continue
      const d = Math.abs(c.x - X) + r() * 16
      if (d < bd) {
        bd = d
        best = c
      }
    }
    if (best) {
      best.on = true
      lit.push({ x: best.x, y: best.y, i, s: 1, d: 0 })
    }
  })
  const off = cells
    .filter((c) => !c.on)
    .map((c) => `<rect x="${n1(c.x)}" y="${n1(c.y)}" width="4.600" height="5.600" fill="#43577a"/>`)
  return [g + off.join(''), lit]
}

/**
 * Snow or rain that can fall for ever: copies wait above and beside the picture, so
 * moving the whole sheet down by its height ends on the very picture it began with.
 */
const falling = (sheet: string, W: number, H: number, slant: number) => {
  const dx = slant * H
  const copy = (x: number, y: number) => `<g transform="translate(${n1(x)} ${n1(y)})">${sheet}</g>`
  const more = copy(-dx, -H) + (slant ? copy(W, 0) + copy(-dx - W, -H) : '')
  return `<g class="m-fall" style="--dx:${n1(dx)}px;--dy:${H}px">${sheet}<g class="m-more">${more}</g></g>`
}

/**
 * Draw a month. `days` lists the arrival day of each visitor-thing (month stamp);
 * without it `o.n` things are scattered freely (share card).
 */
export function drawScene(key: string, days: number[] | null, o: SceneOpts = {}): string {
  const c = SCENES[key]
  const W = o.W ?? PW
  const H = o.H ?? PH
  const r = rng(+key.replace(/\D/g, '') + (o.salt ?? 0) || 5)
  o.hz ??= c.hz
  const n = days ? days.length : (o.n ?? 0)
  const nd = daysIn(key === 'solo' ? '2025-11' : key)
  const dark = o.night ? { k: 1, ...c.night } : null
  let body = c.bg(W, H, r, o)
  if (dark) {
    body = night(body, dark.k, dark.lit)
    if (dark.stars) body += dots(W / 11, W, H * dark.stars, rng(91), '#fff', 0.4, 1.1)
  }
  let units = ''
  let lines = ''
  if (n && (c.u || c.city)) {
    const z: Zone = {
      x0: 9,
      x1: W - 9,
      y0: 0,
      y1: H,
      dw: ((W - 28) / nd) * 1.5,
      ...c.zone?.(W, H, o)
    }
    const xs = days ? days.map((d) => dayX(d, nd, W)) : null
    let P: Spot[]
    if (c.city) {
      const [g, lit] = city(W, H, r, xs ?? Array.from({ length: n }, () => r() * W), o.card)
      body += g
      P = lit
    } else P = scatter(n, r, z, xs, o.ex)
    const k = o.k ?? (key.endsWith('-12') ? 0.8 : 1)
    for (const p of P) {
      p.s = (c.s ?? 1) * k * (c.size ? c.size(p, z, r) : 1)
      p.d = days ? days[p.i] : 0
    }
    P.sort((a, b) => (c.sort === 'size' ? a.s - b.s : a.y - b.y))
    // `--k` spreads the visitors over a round, so they never move in step
    const own = (p: Spot) => {
      // how far to the right there is still ice
      const room = z.in && [24, 16, 8].find((far) => z.in!(p.x + far * p.s, p.y))
      return `class="m-u" style="--k:${((p.i * 0.618) % 1).toFixed(2)}${z.in ? `;--room:${room ?? 0}px` : ''}"`
    }
    const draw = (p: Spot) =>
      c.u
        ? at(
            p.x,
            p.y,
            p.s,
            `<g ${own(p)}>${c.u(p, r, W, H)}</g>`,
            c.rot ? (r() - 0.5) * 2 * c.rot : 0
          )
        : `<rect ${own(p)} x="${n1(p.x)}" y="${n1(p.y)}" width="4.600" height="5.600" fill="${r() < 0.75 ? '#ffd36b' : '#ffe9a8'}"/>`
    if (c.line) lines = P.map((p) => c.line!(p, W, H)).join('')
    if (days) {
      const by: Record<number, string[]> = {}
      for (const p of P) (by[p.d] ??= []).push(draw(p))
      units = Object.entries(by)
        .map(([d, a]) => `<g class="d" data-n="${d}" style="--d:${d}">${a.join('')}</g>`)
        .join('')
    } else units = `<g class="u">${P.map(draw).join('')}</g>`
  }
  // what stands for visitors keeps its colour, only a little dimmer than by day
  if (dark?.k === 1) {
    units = night(units, 0.2)
    lines = night(lines, 0.5)
  }
  const size = o.size ?? 1
  const people = (o.pair ?? [])
    .map(
      ({ guest, x, y }) =>
        `<g transform="translate(${n1(x)} ${n1(y)}) scale(${size})">${c.hero ? c.hero(guest) : medal(guest)}</g>`
    )
    .join('')
  // on the October stage both are already on one screen
  const tie = o.pair && !o.sx ? bunting(o.pair, size, o.tie ?? '#fff') : ''
  const fg = c.fg?.(W, H, r) ?? ''
  const over = days && c.fall !== undefined ? falling(fg, W, H, c.fall) : fg
  return `<svg class="sc-${key.slice(-2)}" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${body}${lines}${units}${tie}${people}${over}</svg>`
}
