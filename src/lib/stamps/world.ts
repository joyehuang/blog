/**
 * Where visitors come from, as a night map: a light in every country or region
 * that has visited, and one paper plane per PLANE visitors, on its way to
 * Melbourne. Land is drawn by hand without borders.
 */
import { at, esc, n1, nextId, rng } from './draw'
import type { CountryRow, Rng } from './types'

/** Visitors per plane. */
export const PLANE = 100
/** West edge of the map: cuts through the Atlantic, so the Pacific stays whole. */
const LON0 = -21
const TOP = 79
const BOTTOM = -54
const HOME: LonLat = [145, -37.8]

type LonLat = [lon: number, lat: number]

// prettier-ignore
const LAND: number[][] = [
  // North America
  [-168,66,-162,70,-156,71,-141,70,-128,70,-115,68,-108,68,-95,69,-94,72,-85,69,-82,67,-87,64,-94,60,-94,58,-88,56.5,-82,55,-82,52.5,-79.5,51.5,-79,54.5,-76.5,56.5,-78,59,-77.5,62.5,-72,61.5,-69.5,59,-66,58.8,-64,60,-61,56,-57,53.5,-56,51.5,-60,50,-66.5,50,-70,47,-65,49,-64.5,47,-61,45.8,-64,44.5,-66,44,-70,43.5,-70.5,41.8,-74,40.5,-76,37,-75.7,35.3,-81,31.5,-80,27,-80.5,25.2,-82,27,-83,29.5,-85,29.8,-89.5,30,-94,29.5,-97.3,27.5,-97.5,23,-96,19.5,-94.5,18.2,-91,18.7,-90,21,-87,21.5,-88,18,-88.5,16,-83.5,15,-83.7,11,-82,9,-79.5,9.5,-77.3,8.5,-78.5,7.5,-81,7.3,-83.5,8.5,-85.8,10.5,-87.5,13,-92,14.5,-95,16,-99,16.7,-104,19,-105.5,20.5,-106,23,-109.5,26.5,-112.5,30,-114.5,31.5,-112.5,28,-110,23.5,-112,25.5,-115,28.5,-117,32.5,-120.5,34.5,-122.5,37.5,-124.3,40.5,-124,46,-123,49,-128,51,-130.5,54.5,-135,58,-140,60,-146,60.5,-151,59.5,-154,58,-160,55.5,-164,54.7,-158,58,-162,59,-165,61,-165,63,-161,64.5,-167,65],
  // Greenland and the Canadian arctic
  [-73,78,-60,82,-40,83.4,-26,82,-22,77,-24,71,-32,68,-40,65,-43.5,60,-49,62,-53,67,-54,70,-58,75,-68,76],
  [-61.5,66.5,-65,62.5,-72,64,-78,64.5,-73,68,-85,70,-90,73.5,-80,73.8,-72,71.5],
  [-117,73,-105,73,-101,69.5,-110,68.7,-117,70], [-90,81,-64,82.8,-75,78.5,-88,76.5],
  // Caribbean, Newfoundland
  [-85,22,-80,23,-74.5,20.2,-77.5,19.9,-82,22.4], [-74,19.8,-70,19.8,-68.5,18.4,-74,18.2], [-59,48,-56,51.5,-53,47.5,-55.5,46.9],
  // South America
  [-77.5,8.5,-75,11,-71.5,12.3,-68,11,-62,10.6,-57,6,-51.5,4.3,-50,0,-44,-2.5,-39,-3.2,-35.2,-5.5,-35,-9,-39,-13,-39.3,-18,-41,-22,-45,-23.5,-48.5,-26,-49,-29,-53,-33.5,-57,-34.7,-57,-36.8,-58.5,-38.5,-62.2,-39,-65,-41,-65,-45,-67.5,-46.5,-66,-48.5,-69,-51,-68.3,-53,-66,-55,-70,-55,-74,-52.5,-75.5,-48,-73.5,-42,-73.5,-37,-71.5,-31,-70.3,-19,-76,-14,-79.5,-7.5,-81.2,-5,-80,-3,-80.8,-1,-78.8,1.5,-77.3,4],
  // Africa, Madagascar
  [-6,35.8,-2,35.2,5,36.8,10.5,37.3,11,34,15.5,32.3,20,32,22,32.8,29,31,33,31,34.5,28,36,24,37.3,20.5,39.5,15.5,43,12,44.5,10.5,51,11.8,49,7,45.5,2,40.5,-2.5,39.2,-7,40.7,-14,35.5,-20,35.4,-24,32.8,-27,30,-31.5,26,-34,19,-34.7,17,-29.5,14.5,-22.5,12,-17,13.7,-11,12,-5.5,9,-1,9.5,4,5.5,4.5,1,6,-4,5.2,-8,4.4,-13,8.5,-16.7,12.5,-17.3,14.8,-16.3,19,-17,21,-14.5,26,-10,29.5,-9.5,32,-6.5,34],
  [49.3,-12.2,50.3,-15.5,47,-25,44,-24.5,44.3,-17,47,-15],
  // Eurasia
  [-9,37,-9.3,39,-8.8,43.2,-1.8,43.4,-1.2,46,-4.5,48.3,-1.5,48.7,1.5,50.3,4.5,52.5,8.5,53.8,8.2,57,10.5,57.6,10.5,55,12.5,54.3,18.5,54.7,21,56,24,57.5,23.5,59.2,30,60,25,60.2,21.5,61,21.5,63,25.2,65,22,65.8,17.5,62,18.5,60,16.5,57,14.2,55.5,12.8,56,11,59,8,58,5.2,59.5,5,62,10,64,14,67.5,20,70,26,71,31,70,41,67.5,40,66,33,66.7,37,64,44,66,44,68.5,54,68.5,61,69,68,68.5,67,72,72,73,73,70,74,67,76,72,81,73.5,98,76.3,105,77.7,113,74,127,73.5,131,71,140,72.8,152,71,161,69.5,171,70,180,69,190,66,180,64.7,178.5,62.5,170,60,163.5,59.8,162.5,56,157,51,156,57,163.5,62,156,61.5,152,59,143,59.3,135.5,54.7,141,53,140,48,135,43.5,130.5,42.3,127.5,39.8,129.4,37,129,35.2,126.5,34.5,126.5,37.5,125,38,125,39.7,121.5,39,122,40.7,118,39.2,119,37.3,122.5,37,119.3,35,121.8,31.5,121.8,28.7,119,25.3,114.5,22.5,110,20.5,108,21.6,105.7,19,109,13.5,109,11.5,105,8.7,105,10.3,102.5,12,100.7,13.4,99.3,10.5,100.3,7,103.4,4,104,1.4,101.3,3,100.3,6,98.4,8.2,98.7,12,97.5,16.5,94.3,16,94.2,19,91.5,22.5,88,21.7,85,19.5,80.3,15.5,80,11,77.5,8.1,74.5,14,72.8,19.5,72.5,21.5,69,22.3,66.5,25.3,61.5,25.1,57,27,54,26.6,50.5,29.8,48.3,30,50,26.5,51.5,25.5,54,24.2,56.3,26,59.8,22.5,57.7,19,55,17.2,52,15.8,45,12.8,43.3,13,42.5,16.5,39,21,35,28,34.9,29.5,34.5,31.5,36,35,36,36.8,32,36.1,27.5,36.7,26.5,39.3,29,41.2,35,42,41.5,41.5,37,45,39,47.2,35,46.2,36.5,45.3,33.7,44.4,32.5,46,30.5,46,28,43.3,28.8,41.2,26,40.8,23.5,40.3,24,38,22.7,36.5,21,38.7,19.4,41.5,15.5,43.5,13.7,45.3,12.3,45,13.7,43.5,18.4,40,16.8,39.7,16.5,38,15.7,38.2,15.5,40,12.2,41.8,10,44,6.5,43.2,3.2,43.2,3.2,41.8,-0.3,39.3,-2,36.8,-5.5,36.1],
  // British Isles, Iceland, Svalbard, Novaya Zemlya
  [-5.5,50,1.3,51.2,1.5,52.8,-1.5,55,-2,57.6,-5,58.6,-6,56.5,-3.2,54.8,-4.5,53,-5,51.7,-3,51.4], [-10,51.7,-6.2,52.2,-6,54.5,-8,55.2,-10,54],
  [-20.5,66.3,-14.5,66,-14,64.8,-19,63.5,-20.5,63.8], [52,71,56,73.5,67,76.7,60,75.5,56,72,57,70.7], [11,79,20,80.3,25,79.8,17,76.8],
  // Japan, Sakhalin, Taiwan, Hainan
  [130.9,34,133,35.5,137,37.2,140,40,141,41.4,142,39.5,140.8,36,138.7,34.7,135.7,33.6,135,34.6], [140.2,42,141.7,45.4,145.3,43.5,143,42], [129.8,33,131.8,33.5,131.3,31.4,130.2,31.3],
  [142,54,143.5,49.5,142.5,46,142,50], [121,25.2,121.9,24.9,120.9,22,120.1,23.2], [108.8,19.3,110.8,20,110,18.4],
  // South-east Asia, Sri Lanka, New Guinea
  [120.5,18.3,122.2,18.3,121.7,15.5,123.8,13,120.8,13.8,120,15.8], [122.2,7.5,125.5,9.7,126.4,7,125.5,5.7,124,6.8], [122,11.5,125,12.3,125,10.5,123,9.6],
  [109.2,1.5,111.5,2.5,116.8,7,119,5,117.5,1,116,-4,111.5,-3.3,109.5,-1], [95.3,5.5,98,4.2,103.5,0,106,-3,105.7,-5.8,102,-4,98.7,1.5], [105.3,-6.7,108.5,-6.7,114.4,-7.7,114.3,-8.6,107,-7.6],
  [119.5,-5.5,119,-2.5,120.5,0.9,125,1.5,121,0,123,-1,121.5,-2,122.7,-4.8,121,-3.8,120.3,-5.5], [131,-1,134,-0.9,135,-3.2,141,-2.6,146,-5.5,148,-8.3,150.5,-10.5,146,-8.5,143,-9.2,138,-8.2,137.7,-5.5,133,-4],
  [80,9.6,81.8,7.5,80.6,6,79.8,7.5], [123.7,-10.2,127,-8.4,125,-9.3],
  // Australia, Tasmania, New Zealand
  [113.7,-22.5,114.2,-26.5,115.7,-32,115.2,-34.2,118,-35,123.5,-34,129,-31.6,134,-32.8,135.8,-34.8,138,-33.2,138,-35.6,140.5,-38,144,-38.5,146.5,-39,150,-37.3,151.3,-33.5,153.5,-28.7,153,-25,149.5,-21.5,146.2,-18.8,145.4,-15,142.5,-10.8,141.5,-13,140.8,-17.4,137,-16,135.5,-14.8,136.8,-12.2,132.5,-11.3,130.5,-12.6,128.3,-14.8,125,-14.5,122.2,-18,117,-20.7],
  [144.7,-40.8,148.3,-40.9,147.5,-43.5,145.8,-43], [172.8,-34.5,175.8,-36.8,178.4,-37.7,175.3,-41.5,173.8,-39.3,174.7,-37], [172.7,-40.6,174.2,-41.7,171,-45,168.5,-46.6,166.5,-45.9,170.5,-42.8]
]
const CASPIAN = [
  47, 45, 51.5, 46.8, 53, 45, 51, 43, 53.5, 40, 53.8, 37, 50, 37.5, 49.3, 40.5, 47.5, 43
]

// prettier-ignore
const PLACE: Record<string, LonLat> = {
  CN:[108,33],US:[-98,39],JP:[138,36.5],SG:[104,1.3],HK:[114.2,22.3],AU:[134,-25],TW:[121,23.7],GB:[-1.5,52.8],KR:[127.8,36.5],DE:[10,51],CA:[-105,55],BR:[-52,-10],VN:[106.5,16],NL:[5.4,52.2],NZ:[172.5,-42],MY:[102.3,4],FR:[2.5,46.6],IN:[78.5,22],PL:[19.3,52],MX:[-102,23.5],ES:[-3.7,40],ID:[113,-1],AE:[54.3,23.8],SE:[15.5,62],ZA:[24,-29.5],DK:[9.4,56],BD:[90,24],CO:[-73,4],IT:[12.3,42.8],IE:[-8,53.3],PH:[121.5,16.5],ME:[19.3,42.7],NP:[84,28.2],TR:[34,39],GR:[22,39.3],TH:[101,15.5],IQ:[43.5,33],KH:[105,12.6],CL:[-71,-33],UA:[31.5,49],AR:[-65,-35],CH:[8.2,46.8],MO:[112.6,21.6],NG:[8,9.5],SA:[44.5,24],SC:[55.5,-4.6],EC:[-78.3,-1.5],LT:[24,55.3],PK:[69.5,30],PR:[-66.4,18.2],RO:[25,45.8],VE:[-66,7.5],FI:[26.5,63],KE:[37.8,0.5],BO:[-64.5,-16.7],CR:[-84,10],CZ:[15.5,49.8],RU:[90,62],AT:[14.3,47.5],BE:[4.5,50.6],BH:[50.5,26],CY:[33.2,35],DO:[-70.5,19],IL:[35,31.3],LA:[103,18.5],LU:[6.1,49.6],PT:[-8.2,39.6],GE:[43.8,42.2],GT:[-90.4,15.6],JM:[-77.3,18.1],PE:[-75,-9.5],SK:[19.5,48.7],UZ:[64,41.5],AL:[20,41.1],AZ:[47.7,40.4],BF:[-1.6,12.3],BN:[114.7,4.6],DM:[-61.3,15.4],ET:[39.5,8.8],GY:[-59,5],JO:[36.6,31],KW:[47.7,29.4],KZ:[67.5,48],MA:[-6.5,32],MK:[21.7,41.6],MU:[57.6,-20.2],NO:[9,61.5],PA:[-80,8.5],PY:[-58.3,-23.2],RS:[21,44.2],SR:[-56,4],TN:[9.5,34.3],TZ:[34.8,-6.3],UG:[32.4,1.3]
}

/** Plane colours for the biggest streams; everyone else flies white. */
const COLOURS: Record<string, [string, string]> = {
  CN: ['#ff8468', '#d8492f'],
  US: ['#ffd36b', '#d99a1c'],
  JP: ['#d9c4ff', '#9c7be0'],
  SG: ['#8ff0d0', '#3fae8c'],
  HK: ['#9fdcff', '#4a9fd6'],
  AU: ['#ffb7c9', '#e0708f'],
  TW: ['#c8f29a', '#7dbb45']
}

const NAMES: Record<string, string> = { CN: '中国', HK: '香港', TW: '台湾', MO: '澳门' }
export const placeName = (code: string) => {
  if (NAMES[code]) return NAMES[code]
  try {
    return new Intl.DisplayNames(['zh-CN'], { type: 'region' }).of(code) ?? code
  } catch {
    return code
  }
}

/** Where the name sits relative to the light: dx, dy, anchor. */
const LABELS: Record<string, [dx: number, dy: number, anchor: string]> = {
  CN: [-22, -44, 'middle'],
  US: [26, -20, 'start'],
  JP: [18, -8, 'start'],
  SG: [-14, 18, 'end'],
  HK: [-30, 10, 'end'],
  AU: [-14, 2, 'end'],
  TW: [16, 12, 'start']
}

export interface Plane {
  /** Positions from take-off to where the plane is drawn, as CSS transforms */
  frames: string[]
  delay: number
}

export function worldMap(
  W: number,
  H: number,
  countries: CountryRow[],
  scale = 1
): { svg: string; planes: Plane[] } {
  const X = (lon: number) => ((((lon - LON0) % 360) + 360) % 360) * (W / 360)
  const Y = (lat: number) => ((TOP - lat) / (TOP - BOTTOM)) * H
  const r = rng(26)

  // Round every corner by drawing through edge midpoints.
  const shape = (flat: number[]) => {
    const base = flat[0]
    const pts: LonLat[] = []
    for (let i = 0; i < flat.length; i += 2) {
      // keep one coastline on one side of the map edge
      const x = X(base) + (flat[i] - base) * (W / 360)
      pts.push([x, Y(flat[i + 1])])
    }
    const mid = (a: LonLat, b: LonLat) => `${n1((a[0] + b[0]) / 2)} ${n1((a[1] + b[1]) / 2)}`
    return `M${mid(pts[pts.length - 1], pts[0])}${pts
      .map((p, i) => `Q${n1(p[0])} ${n1(p[1])} ${mid(p, pts[(i + 1) % pts.length])}`)
      .join('')}Z`
  }
  const land = LAND.map(shape).join('')
  const sea = nextId('sea')
  const glow = nextId('glow')
  const home: LonLat = [X(HOME[0]), Y(HOME[1])]

  const back =
    `<defs><linearGradient id="${sea}" x2="0" y2="1"><stop stop-color="#141a47"/><stop offset="1" stop-color="#2f4a9c"/></linearGradient>` +
    `<radialGradient id="${glow}"><stop stop-color="#ffe7a3" stop-opacity=".95"/><stop offset=".35" stop-color="#ffd36b" stop-opacity=".45"/><stop offset="1" stop-color="#ffd36b" stop-opacity="0"/></radialGradient></defs>` +
    `<rect width="${W}" height="${H}" fill="url(#${sea})"/>` +
    waves(W, H, r) +
    `<path d="${land}" transform="translate(0 ${4 * scale})" fill="#0f1440" opacity=".45"/>` +
    `<path d="${land}" fill="#5563b8" stroke="#7d8ad8" stroke-width="${1.1 * scale}" stroke-linejoin="round"/>` +
    `<path d="${shape(CASPIAN)}" fill="#1f2c70"/>`

  const taken: LonLat[] = []
  const planes: Plane[] = []
  let streams = ''
  let lights = ''
  let names = ''
  countries.forEach(([code, visitors], index) => {
    const place = PLACE[code]
    if (!place) return
    const a: LonLat = [X(place[0]), Y(place[1])]
    const count = Math.round(visitors / PLANE)
    const size = Math.min(13, 4.6 + Math.sqrt(visitors) / 9) * scale
    lights += `<circle cx="${n1(a[0])}" cy="${n1(a[1])}" r="${n1(size)}" fill="url(#${glow})"/><circle cx="${n1(a[0])}" cy="${n1(a[1])}" r="${n1(1.7 * scale)}" fill="#fff6d6"/>`

    // a gentle arc home, bowing away from the straight line
    const dx = home[0] - a[0]
    const dy = home[1] - a[1]
    const bow = (Math.abs(dx) > Math.abs(dy) ? -0.2 : 0.12) * Math.sign(dx || 1)
    const c: LonLat = [a[0] + dx / 2 - dy * bow, a[1] + dy / 2 + dx * bow]
    const pos = (t: number): LonLat => [
      (1 - t) ** 2 * a[0] + 2 * t * (1 - t) * c[0] + t * t * home[0],
      (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * c[1] + t * t * home[1]
    ]
    const dir = (t: number) =>
      Math.atan2(
        2 * (1 - t) * (c[1] - a[1]) + 2 * t * (home[1] - c[1]),
        2 * (1 - t) * (c[0] - a[0]) + 2 * t * (home[0] - c[0])
      )
    const spread = (9 + Math.sqrt(count) * 5.4) * scale
    const far = code === 'AU' ? 0.5 : count > 100 ? 0.86 : 0.72
    let group = ''
    for (let i = 0; i < count; i++) {
      let best: { p: LonLat; t: number; off: number } | null = null
      let bestGap = -1
      for (let tries = 0; tries < 22; tries++) {
        const t = 0.02 + far * r() ** 1.55
        // narrow at take-off, widest over the sea, closing in again near home
        const off =
          (r() + r() - 1) * spread * (0.35 + 0.95 * Math.sin(Math.PI * Math.min(1, t * 1.08)))
        const [x, y] = pos(t)
        const th = dir(t)
        const p: LonLat = [x - Math.sin(th) * off, y + Math.cos(th) * off]
        if (p[0] < 8 || p[0] > W - 8 || p[1] < 8) continue
        let gap = Math.hypot(p[0] - home[0], p[1] - home[1]) < 26 * scale ? 0 : 1e9
        for (const q of taken) gap = Math.min(gap, Math.hypot(q[0] - p[0], q[1] - p[1]))
        if (gap > bestGap) {
          bestGap = gap
          best = { p, t, off }
        }
      }
      if (!best) continue
      taken.push(best.p)
      const { t, off } = best
      const steps = 6
      planes.push({
        delay: Math.round(index * 60 + (1 - t) * 700 + r() * 400),
        frames: Array.from({ length: steps + 1 }, (_, s) => {
          const at = (t * s) / steps
          const [x, y] = pos(at)
          const th = dir(at)
          const o = (off * s) / steps
          return `translate(${n1(x - Math.sin(th) * o)}px, ${n1(y + Math.cos(th) * o)}px) rotate(${n1((th * 180) / Math.PI)}deg)`
        })
      })
      const [light, dark] = COLOURS[code] ?? ['#ffffff', '#aab4e6']
      group += `<g class="pl" transform="translate(${n1(best.p[0])} ${n1(best.p[1])}) rotate(${n1((dir(t) * 180) / Math.PI)})"><g transform="scale(${scale})"><path d="M9 0-7-6.500-3.200-.8Z" fill="${light}"/><path d="M9 0-7 6.500-3.200 .8Z" fill="${light}"/><path d="M9 0-3.200-.8-6 0-3.200 .8Z" fill="${dark}"/><path d="M9 0-3.200 .8-4 3.200Z" fill="${dark}" opacity=".7"/></g></g>`
    }
    const label = LABELS[code]
    // on a phone the two smallest names would sit on top of the planes
    if (label && !(scale > 1 && (code === 'HK' || code === 'TW')))
      names += `<text x="${n1(a[0] + label[0] * scale)}" y="${n1(a[1] + label[1] * scale)}" text-anchor="${label[2]}" font-size="${n1(15 * scale)}" font-weight="700" fill="#fff" stroke="#1b2158" stroke-width="${n1(4 * scale)}" stroke-linejoin="round" paint-order="stroke" data-c="${code}">${esc(placeName(code))}</text>`
    streams += `<g class="fly" data-c="${code}">${group}<circle class="hot" cx="${n1(a[0])}" cy="${n1(a[1])}" r="${n1(Math.max(9, size) * 1)}" fill="transparent"/></g>`
  })

  const house = at(
    home[0],
    home[1],
    1.25 * scale,
    `<circle r="34" fill="url(#${glow})"/><path d="M-9-1V10H9V-1Z" fill="#fff3d8"/><path d="M-13 1 0-11 13 1Z" fill="#fe6a4a" stroke="#fe6a4a" stroke-width="2" stroke-linejoin="round"/><rect x="-6" y="2" width="5" height="5" fill="#ffbf3c"/><rect x="2" y="2" width="4.500" height="8" fill="#2d3272"/>`
  )
  return {
    svg: `<g>${back}${lights}${house}<g class="streams">${streams}</g><g class="names">${names}</g></g>`,
    planes
  }
}

const waves = (W: number, H: number, r: Rng) =>
  Array.from({ length: Math.round(W / 16) }, () => {
    const x = r() * W
    const y = H * (0.2 + r() * 0.78)
    return `<path d="M${n1(x)} ${n1(y)}q5-3.500 10 0t10 0" fill="none" stroke="#fff" stroke-width="1.100" opacity="${(0.08 + r() * 0.14).toFixed(2)}" stroke-linecap="round"/>`
  }).join('')
