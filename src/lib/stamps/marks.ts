/**
 * Friend postmarks: every friend gets their own motif, frame and ink colour.
 * Pure string builders, so they run in the browser and at build time.
 */
import { esc, fit, nextId, PAPER } from './draw'
import { countable, crest, findPicture, hash, LIBRARY, ownWord, type Person } from './library'
import type { Friend, Ink } from './types'

/** Ink on white, for pictures that stay light in both themes. */
export const DAY_INK: Record<Ink, string> = {
  blue: '#1f6fb5',
  red: '#d63f27',
  violet: '#7446b8',
  green: '#11806a',
  black: '#2d3272'
}
/** Ink that follows the paper: brighter on night paper. */
export const INK = Object.fromEntries(
  Object.entries(DAY_INK).map(([name, hex]) => [name, `var(--ink-${name}, ${hex})`])
) as Record<Ink, string>
export const NIGHT_VARS =
  '--st-paper:#20243b;--st-ink:#eceffc;--st-dim:#a3abcf;--ink-blue:#82c4f7;--ink-red:#ff957f;--ink-violet:#c4a6f5;--ink-green:#74d6b8;--ink-black:#c5ccf0'

/** Pixel-art rows to rects ('#' = filled). */
const px = (rows: string[], s = 4.4) =>
  rows
    .map((r, y) =>
      [...r]
        .map((c, x) =>
          c == '#'
            ? `<rect x="${(x - r.length / 2) * s}" y="${(y - rows.length / 2) * s}" width="${s}" height="${s}"/>`
            : ''
        )
        .join('')
    )
    .join('')

/** Hand-drawn motifs, each about 48 units wide and centred on the origin. */
const MOTIFS: Record<string, string> = {
  moon: '<circle cy="-7" r="11"/><path d="M-22 11h44M-14 17h28M-7 23h14"/>',
  bear: `<circle cx="-13" cy="-11" r="6"/><circle cx="13" cy="-11" r="6"/><circle cy="3" r="17" fill="${PAPER}"/><g class="f"><circle cx="-6" cy="0" r="2"/><circle cx="6" cy="0" r="2"/><circle cy="8" r="2.6"/></g><ellipse cy="9" rx="8" ry="5.5"/>`,
  moss: '<path d="M0 22V-4M-13 22V6M13 22V4M-22 22h44"/><g class="f"><circle cy="-15" r="4"/><circle cx="-7" cy="-10" r="4"/><circle cx="7" cy="-10" r="4"/><circle cx="-4" cy="-3" r="4"/><circle cx="4" cy="-3" r="4"/><circle cx="-13" cy="4" r="3"/><circle cx="13" cy="2" r="3"/></g>',
  blocks:
    '<path d="M-20 4H0V22H-20ZM0 4H20V22H0ZM-10-14H10V4H-10Z"/><path d="M-14 13h8M6 13h8M-4-5h8"/>',
  wind: '<path d="M-22-8H7a7 7 0 1 0-7-7M-22 1H15a7 7 0 1 1-7 7M-22 10H-3a6 6 0 1 1-6 6"/>',
  lime: '<circle r="20"/><circle r="15"/><path d="M0 0V-15M0 0 13-7.500M0 0 13 7.500M0 0V15M0 0-13 7.500M0 0-13-7.500"/>',
  crown:
    '<path d="M-19 12-22-10-10 0 0-17 10 0 22-10 19 12ZM-19 19H19"/><g class="f"><circle cx="-22" cy="-13" r="2.500"/><circle cy="-20" r="2.500"/><circle cx="22" cy="-13" r="2.500"/></g>',
  ears: `<circle cx="-17" cy="-9" r="9"/><circle cx="17" cy="-9" r="9"/><rect x="-18" y="-9" width="36" height="27" rx="5" fill="${PAPER}"/><circle cy="5" r="8.500"/><circle class="f" cy="5" r="3"/><path d="M-6-9V-13H6V-9"/>`,
  cv: '<path d="M-15-21H7L16-12V21H-15ZM7-21V-12H16"/><circle cx="-6" cy="-9" r="4"/><path d="M-9 2H9M-9 8H9M-9 14H3"/>',
  sprout:
    '<path d="M0 20V-3M0 3C-4-10-17-11-21-11-21 0-11 5 0 3M0-3C4-17 16-20 21-20 21-8 12-1 0-3M-16 20H16"/>',
  scatter:
    '<path d="M-20-20V20H20M-16 14C-4 14 0-12 17-14"/><g class="f"><circle cx="-11" cy="-10" r="2.800"/><circle cx="-3" cy="-15" r="2.800"/><circle cx="-12" cy="2" r="2.800"/></g><circle cx="8" cy="3" r="2.800"/><circle cx="15" cy="-4" r="2.800"/><circle cx="4" cy="13" r="2.800"/>',
  dove:
    '<g class="f">' +
    px([
      '...##.....',
      '..####....',
      '.##.##....',
      '..####...#',
      '...#####.#',
      '...#######',
      '....#####.',
      '.....#.#..',
      '....##.##.'
    ]) +
    '</g>',
  term: '<rect x="-22" y="-17" width="44" height="34" rx="4"/><path d="M-14-6-6 1-14 8M-1 8H11"/>',
  spark:
    '<path d="M-3-21C-1-6 2-3 17-1 2 1-1 4-3 19-5 4-8 1-23-1-8-3-5-6-3-21Z"/><path class="f" d="M15-21c.6 5 1.500 6 6 6.600-4.500.6-5.400 1.500-6 6.400-.6-4.900-1.500-5.800-6-6.400 4.500-.6 5.400-1.600 6-6.600Z"/>',
  glass:
    '<path d="M-14-21H14M-14 21H14M-11-21C-11-8-2-5-2 0-2 5-11 8-11 21M11-21C11-8 2-5 2 0 2 5 11 8 11 21"/><path class="f" d="M-7 18C-5 12 0 10 0 10 0 10 5 12 7 18ZM-5-11H5L0-5Z"/>',
  fish: '<path d="M-21 2C-12-12 7-12 15 2 7 16-12 16-21 2ZM14 2 23-7V11Z"/><circle class="f" cx="-11" cy="-1" r="2.200"/><path d="M-3-5C0 0 0 4-3 9M4-15V-23L11-25V-17"/>',
  leaf: '<path d="M0 23V3M0 7-17 12-13 2-22-6-10-8-7-20 0-12 7-20 10-8 22-6 13 2 17 12ZM0 5-13-5M0 5 13-5M0 5V-9"/>',
  nodes: `<path d="M0 0V-17M0 0 16-5M0 0 10 14M0 0-10 14M0 0-16-5"/><circle r="6" fill="${PAPER}"/><g class="f"><circle cy="-18" r="4"/><circle cx="17" cy="-5" r="4"/><circle cx="11" cy="15" r="4"/><circle cx="-11" cy="15" r="4"/><circle cx="-17" cy="-5" r="4"/></g>`,
  cloud:
    '<path d="M-14 4A8.500 8.500 0 0 1-13-13 12 12 0 0 1 10-14 9 9 0 0 1 14 4ZM-12 12H2M-4 19H14"/>',
  dango: `<path d="M0-24V24"/><g fill="${PAPER}"><circle cy="-13" r="9"/><circle cy="3" r="9"/><circle cy="19" r="0"/></g><g class="f"><circle cx="-3" cy="-14" r="1.400"/><circle cx="3" cy="-14" r="1.400"/><circle cx="-3" cy="2" r="1.400"/><circle cx="3" cy="2" r="1.400"/></g>`,
  bug: '<ellipse cy="4" rx="11" ry="15"/><path d="M0-11V19M-6-10a6 6 0 0 1 12 0M-4-16-9-22M4-16 9-22M-11 0-20-5M-11 6H-21M-10 12-19 18M11 0 20-5M11 6H21M10 12 19 18"/>',
  globe: '<circle r="20"/><ellipse rx="8.500" ry="20"/><path d="M-20 0H20M-17-10H17M-17 10H17"/>',
  dunes:
    '<path d="M-23 18C-14 18-10 4-4 4S8 18 23 18M-23 8C-18 8-14-2-10-2S-5 2-3 4M6 11C10 6 12 2 15 2S20 6 23 8"/><circle cx="6" cy="-13" r="7"/>',
  dust:
    '<g class="f">' +
    Array.from({ length: 30 }, (_, i) => {
      const a = i * 2.4,
        r = 3.9 * Math.sqrt(i + 0.6)
      return `<circle cx="${(r * Math.cos(a)).toFixed(1)}" cy="${(r * Math.sin(a)).toFixed(1)}" r="${(2.5 - i * 0.05).toFixed(2)}"/>`
    }).join('') +
    '</g>',
  drop: '<path d="M0-22C10-7 15-1 15 7A15 15 0 0 1-15 7C-15-1-10-7 0-22ZM-8 8A8 8 0 0 0 0 16"/>',
  sun: '<path d="M-12 8a12 12 0 0 1 24 0M-22 8H22M-14 15H14M-6 22H6M0-11V-20M-13-6-19-12M13-6 19-12"/>'
}

/**
 * Friends whose postmark was drawn or picked by hand, keyed by host. Everyone else is
 * dressed by `lookFor`; add a line here (MOTIFS or LIBRARY key) to overrule it.
 */
const LOOK: Record<string, [motif: string, ink: Ink]> = {
  'sanbaiblog.cn': ['moon', 'blue'],
  'wengxiaoxiong.com': ['bear', 'black'],
  'kyc001.github.io': ['moss', 'green'],
  'evanlin.site': ['blocks', 'violet'],
  'windchant.online': ['wind', 'blue'],
  'limening.vercel.app': ['lime', 'green'],
  'blog.forhermajesty.com': ['crown', 'violet'],
  'bigeartutu.beauty': ['ears', 'red'],
  'llingqi77-tech.github.io/cv': ['cv', 'blue'],
  'ardenj.pages.dev': ['sprout', 'green'],
  'yayajjiang.github.io': ['scatter', 'red'],
  'blog.cooingcode.space': ['dove', 'violet'],
  'blog.joshua2008.top': ['term', 'black'],
  'cxin.vercel.app': ['spark', 'blue'],
  'weisley1314.com': ['glass', 'red'],
  'ailiujiarui.github.io/blog': ['fish', 'blue'],
  'wutongyu.site': ['leaf', 'green'],
  'lizaixi01.github.io': ['nodes', 'violet'],
  'yunling086.pages.dev': ['cloud', 'blue'],
  'clannad.top': ['dango', 'red'],
  'ragnote.top': ['bug', 'black'],
  'lloydkai.cn': ['globe', 'blue'],
  'sanduanhuang.dpdns.org': ['dunes', 'red'],
  'mjzy.tech': ['dust', 'violet'],
  'clerimia.github.io': ['drop', 'green'],
  'suenyiyang.com': ['sun', 'red']
}

const INKS: Ink[] = ['blue', 'red', 'violet', 'green', 'black']
export const pinned = (host: string): string | null => LOOK[host]?.[0] ?? null

/**
 * Motif and ink of a friend. The build and the application form both ask here, so the
 * postmark someone is shown while applying is the one that goes on the wall.
 */
export const lookFor = (who: Person, taken: ReadonlySet<string | null>) => {
  const look = LOOK[who.host]
  if (look) return { motif: look[0], ink: look[1], why: '' }
  const ink = INKS[hash(who.host) % INKS.length]
  const found = findPicture(who, taken)
  if (found) return { motif: found.motif, ink, why: `图案取自${found.from}里的「${found.word}」` }
  const word = ownWord(who.host)
  return {
    motif: null,
    ink,
    why: countable(word)
      ? `${word} 有 ${word.length} 个${/\d/.test(word) ? '字符' : '字母'}，开成 ${word.length} 瓣`
      : `花纹取自网址里的 ${word}`
  }
}

/** File name of a friend's avatar data under /links/faces/. */
export const faceSlug = (host: string) => host.replaceAll('/', '-')

const art = (f: Friend) => (f.motif && (MOTIFS[f.motif] ?? LIBRARY[f.motif]?.art)) || crest(f.host)
export const motif = (f: Friend, s = 1) => `<g class="mo" transform="scale(${s})">${art(f)}</g>`

const FRAMES: string[] = [
  '<circle r="33"/><circle r="22" stroke-width="1"/>',
  '<path d="M-13-33H13L33-13V13L13 33H-13L-33 13V-13Z"/><circle r="22" stroke-width="1"/>',
  `<path d="${Array.from({ length: 14 }, (_, i) => {
    const p = (k: number) =>
      `${(31 * Math.cos((k / 14) * 6.2832)).toFixed(1)} ${(31 * Math.sin((k / 14) * 6.2832)).toFixed(1)}`
    return (i ? '' : 'M' + p(0)) + `A7.400 7.400 0 0 1 ${p(i + 1)}`
  }).join('')}Z"/><circle r="22" stroke-width="1"/>`,
  '<circle r="33"/><circle r="30" stroke-width="1"/><circle r="22" stroke-width="1" stroke-dasharray="2.500 2.500"/>'
]

/** A postmark, radius about 33, opaque so it stays legible on a picture. */
export const mark = (f: Friend, id = nextId('p')) => {
  const host = f.host.toUpperCase()
  return `<g class="vs" style="--c:${INK[f.ink]};stroke-width:2">${FRAMES[f.i % 4].replace('/>', ` fill="${PAPER}"/>`)}<path id="${id}" fill="none" stroke="none" d="M-24.500 0A24.500 24.500 0 0 1 24.500 0"/><text font-size="${fit(host, 58, 6.8)}" font-weight="700"><textPath href="#${id}" startOffset="50%" text-anchor="middle">${esc(host)}</textPath></text><g transform="translate(0 -5)" style="stroke-width:2.600">${motif(f, 0.5)}</g><text y="15.500" text-anchor="middle" font-size="8.600" font-weight="800">${f.since.slice(5).replace('-', '.')}</text></g>`
}

/** The postmark that joins the two stamps of a share card: both addresses around one date. */
export const seal = (f: Friend, home: string) => {
  const top = nextId('p')
  const bottom = nextId('p')
  const around = (id: string, value: string) =>
    `<text font-size="${fit(value, 60, 6.6)}" font-weight="700"><textPath href="#${id}" startOffset="50%" text-anchor="middle">${esc(value)}</textPath></text>`
  return `<g class="vs" style="--c:${INK[f.ink]};stroke-width:2">${FRAMES[f.i % 4].replace('/>', ` fill="${PAPER}"/>`)}<path id="${top}" fill="none" stroke="none" d="M-24.500 0A24.500 24.500 0 0 1 24.500 0"/><path id="${bottom}" fill="none" stroke="none" d="M-29.200 0A29.200 29.200 0 0 0 29.200 0"/>${around(top, f.host.toUpperCase())}${around(bottom, home.toUpperCase())}<g transform="translate(0 -6.500)" style="stroke-width:2.600">${motif(f, 0.42)}</g><text y="11" text-anchor="middle" font-size="7" font-weight="800">${f.since.replaceAll('-', '.')}</text></g>`
}

/** Rubber-stamp ink: speckled fill and a slightly wobbly edge. */
export const INK_FILTER = (id: string) =>
  `<filter id="${id}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="2" seed="4" result="n"/><feColorMatrix in="n" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -5 3.95" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in" result="s"/><feTurbulence type="fractalNoise" baseFrequency=".06" numOctaves="2" result="w"/><feDisplacementMap in="s" in2="w" scale="1.3"/></filter>`

/** Shared by the page and by exported card images. Class names are scoped by the caller. */
export const MARK_CSS =
  '.vs{fill:none;stroke:var(--c);stroke-width:2.6;stroke-linejoin:round;stroke-linecap:round}.vs text{fill:var(--c);stroke:none}.vs .f{fill:var(--c)}.vs .mo{stroke-width:2.2}'

/** The rubber stamper, 150 x 220; the base centre sits at (75, 196). */
export const STAMPER = `<svg viewBox="0 0 150 220" width="150" height="220"><ellipse cx="75" cy="196" rx="66" ry="17" fill="var(--ink)"/><path d="M9 178v16c0 10 30 18 66 18s66-8 66-18v-16Z" fill="#1f2459"/><ellipse cx="75" cy="178" rx="66" ry="17" fill="#3d449a"/><path d="M30 176C30 140 56 138 58 112V78H92V112C94 138 120 140 120 176 112 186 38 186 30 176Z" fill="#2d3272"/><path d="M38 174C40 146 63 140 64 112V78H72V112C72 146 54 152 52 180Z" fill="#6670c8" opacity=".7"/><rect x="54" y="70" width="42" height="13" rx="6" fill="#d6f3ea"/><circle cx="75" cy="40" r="33" fill="#fe6a4a"/><ellipse cx="64" cy="28" rx="11" ry="8" fill="#ffb09c" transform="rotate(-30 64 28)"/></svg>`
