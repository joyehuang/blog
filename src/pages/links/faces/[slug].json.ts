/** One small file per friend (and `joye`) with the avatar and its colour, for the share cards. */
import type { APIRoute } from 'astro'
import { friendFace, joyeFace } from '@/lib/stamps/faces'
import { friends } from '@/lib/stamps/friends'
import { faceSlug } from '@/lib/stamps/marks'

export const prerender = true

export const getStaticPaths = () => [
  { params: { slug: 'joye' }, props: { avatar: '' } },
  ...friends.map((f) => ({ params: { slug: faceSlug(f.host) }, props: { avatar: f.avatar } }))
]

export const GET: APIRoute = async ({ props }) =>
  new Response(JSON.stringify(props.avatar ? await friendFace(props.avatar) : await joyeFace()), {
    headers: { 'content-type': 'application/json' }
  })
