export type Rng = () => number
export type Ink = 'blue' | 'red' | 'violet' | 'green' | 'black'

/** [ISO date, visitors, page views] */
export type DayRow = [date: string, visitors: number, views: number]
/** [ISO country code, visitors, page views] */
export type CountryRow = [code: string, visitors: number, views: number]

/** Snapshot of Vercel Web Analytics plus commit counts (src/data/site-stats.json). */
export interface SiteStats {
  asOf: string
  total: { visitors: number; pageviews: number }
  days: DayRow[]
  months: Record<string, [visitors: number, views: number]>
  top: Record<string, [title: string, views: number]>
  commits: Record<string, number>
  countries: CountryRow[]
}

export interface Post {
  date: string
  title: string
  href: string
}

export interface Friend {
  /** 0-based order of arrival */
  i: number
  name: string
  /** Joye's nickname for them, shown on the wall instead of the name */
  label?: string
  url: string
  host: string
  intro: string
  /** ISO date the link was made */
  since: string
  note: string
  motif: string | null
  ink: Ink
  /** Made with the try-it form, not a real friend */
  trial?: boolean
}

export interface StampsData {
  stats: SiteStats
  posts: Post[]
  friends: Friend[]
  /** Inner SVG of Jojo, empty when the private package is absent */
  jojo: string
}

export type KeepOut =
  | { r: number; x: number; y: number }
  | { x0: number; x1: number; y0: number; y1: number }

export interface Zone {
  x0: number
  x1: number
  y0: number
  y1: number
  /** Horizontal spread around the arrival day */
  dw: number
  in?: (x: number, y: number) => boolean
}

/** One drawn visitor. */
export interface Spot {
  x: number
  y: number
  /** Index into the month's arrival order */
  i: number
  s: number
  /** Day of month */
  d: number
}

export interface SceneOpts {
  W?: number
  H?: number
  /** Exact number of things to draw (share cards); omitted = the month's own count */
  n?: number
  /** Scale of each drawn thing */
  k?: number
  salt?: number
  card?: boolean
  /** Draw the night edition */
  night?: boolean
  /** Horizon, as a share of the height */
  hz?: number
  hero?: Friend
  hx?: number
  hy?: number
  /** Stage screen position and scale (October) */
  sx?: number
  sy?: number
  sk?: number
  ex?: KeepOut[]
}

export interface Scene {
  /** Measure word + noun, e.g. 把雨伞 */
  word: string
  /** Share card backdrop */
  deep: string
  /** Text colour on the picture */
  tx: string
  hz?: number
  s?: number
  rot?: number
  sort?: 'size'
  city?: 1
  /** Night edition: how far colours sink (1 for a daytime scene), what lights up, how far down the stars go */
  night?: { k?: number; lit?: Record<string, string>; stars?: number }
  bg: (W: number, H: number, r: Rng, o: SceneOpts) => string
  zone?: (W: number, H: number, o: SceneOpts) => Partial<Zone>
  size?: (p: Spot, z: Zone, r: Rng) => number
  /** Draws one visitor at the origin */
  u?: (p: Spot, r: Rng, W: number, H: number) => string
  line?: (p: Spot, W: number, H: number) => string
  hero?: (f: Friend, x: number, y: number, W: number, H: number, o: SceneOpts) => string
  fg?: (W: number, H: number, r: Rng) => string
}
