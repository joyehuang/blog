import type { APIRoute, GetStaticPaths } from 'astro'
import stats from '@/data/site-stats.json'
import { n1, perf, svg } from '@/lib/stamps/draw'
import { FRIENDS } from '@/lib/stamps/friends'
import { mark, MARK_CSS } from '@/lib/stamps/marks'
import { drawScene, markSpots, SCENES, SH, SW, unitDays } from '@/lib/stamps/scenes'
import type { SiteStats } from '@/lib/stamps/types'

export const prerender = true

const site = stats as unknown as SiteStats

export const getStaticPaths: GetStaticPaths = () =>
  Object.keys(site.months)
    .filter((month) => SCENES[month])
    .map((month) => ({ params: { month } }))

/** One loose stamp with punched edges, for pages that show a few of them as images. */
export const GET: APIRoute = ({ params }) => {
  const month = params.month!
  const marks = markSpots(FRIENDS.filter((f) => f.since.startsWith(month)))
    .map(
      ([f, x, y, z, rot]) =>
        `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(rot)}) scale(${z})">${mark(f)}</g>`
    )
    .join('')
  const body = `<style>${MARK_CSS}</style><mask id="edge"><rect width="${SW}" height="${SH}" fill="#fff"/>${perf(0, 0, SW, SH, 1, 1, '#000', 12, 3.6)}</mask><g mask="url(#edge)"><rect width="${SW}" height="${SH}" fill="#fff"/><g transform="translate(14 14)">${drawScene(month, unitDays(site, month))}</g>${marks}</g>`
  return new Response(
    svg(SW, SH, body, `width="${SW}" height="${SH}" font-family="system-ui, sans-serif"`),
    { headers: { 'Content-Type': 'image/svg+xml; charset=utf-8' } }
  )
}
