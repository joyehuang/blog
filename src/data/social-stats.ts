/**
 * Follower counts for the Social Networks block on /about (both languages).
 *
 * `/about` is rendered on demand and cached at the edge (SOCIAL_CACHE), so
 * platforms with a public endpoint are re-read about once an hour. `count` is the last number checked by hand: it is what shows when the
 * endpoint fails, and the only number for platforms without one.
 */
export type SocialId = 'github' | 'bilibili' | 'xiaohongshu' | 'x'

export interface SocialSource {
  count: number
  /** the day `count` was recorded */
  checked: string
  live?: { url: string; read: (body: any) => unknown }
}

export const socialSources: Record<SocialId, SocialSource> = {
  github: {
    count: 151,
    checked: '2026-12-24',
    live: { url: 'https://api.swo.moe/stats/github/joyehuang', read: (b) => b?.count }
  },
  bilibili: {
    count: 2047,
    checked: '2026-12-24',
    live: {
      url: 'https://api.bilibili.com/x/relation/stat?vmid=3546914882587480',
      read: (b) => b?.data?.follower
    }
  },
  // Logged-out visitors only get "1000+", so this one is updated by hand.
  xiaohongshu: { count: 2311, checked: '2026-06-22' },
  // X's own API needs a paid login; FxTwitter mirrors the public profile.
  x: {
    count: 796,
    checked: '2026-12-24',
    live: { url: 'https://api.fxtwitter.com/deshiou0604', read: (b) => b?.user?.followers }
  }
}

/**
 * Vercel-CDN-Cache-Control for /about: serve the cached page and refresh it in the
 * background, because an uncached FxTwitter read can take 3-4 s.
 */
export const SOCIAL_CACHE = 'max-age=3600, stale-while-revalidate=604800'

const TIMEOUT_MS = 6000

/** `asOf` is set when the number is the recorded one rather than a fresh read. */
export async function getFollowers(id: SocialId): Promise<{ count: number; asOf?: string }> {
  const { count, checked, live } = socialSources[id]
  const recorded = { count, asOf: checked }
  if (!live) return recorded
  try {
    const res = await fetch(live.url, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; personal-site)' }
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const value = live.read(await res.json())
    if (typeof value !== 'number' || !(value > 0)) throw new Error('no follower count in response')
    return { count: value }
  } catch (error) {
    console.error(`[social-stats] ${id}: ${error}; showing the count from ${checked}`)
    return recorded
  }
}
