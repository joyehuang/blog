/** The friend list as the stamps use it: sorted by arrival, each with a motif and ink. */
import links from 'public/links.json'

import { lookFor } from './marks'
import type { Friend } from './types'

const bareHost = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')

export const FRIENDS: Friend[] = links.friends[0].link_list
  .map((f, order) => ({ ...f, order }))
  .sort((a, b) => a.since.localeCompare(b.since) || a.order - b.order)
  .map((f, i) => {
    const host = bareHost(f.link)
    return {
      i,
      name: f.name,
      url: f.link,
      host,
      intro: f.intro,
      since: f.since,
      note: f.note ?? '',
      ...lookFor(host, i)
    }
  })
