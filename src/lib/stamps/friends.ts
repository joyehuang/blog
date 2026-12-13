/** Friends of the site in order of arrival, read from public/links.json at build time. */
import links from 'public/links.json'

import { lookFor, pinned } from './marks'
import type { Friend } from './types'

export const bareHost = (url: string) =>
  url
    .trim()
    .replace(/^https?:\/\/(www\.)?/, '')
    .replace(/\/$/, '')

interface LinkRow {
  name: string
  label?: string
  intro: string
  link: string
  avatar: string
  since: string
  note?: string
}

const rows: LinkRow[] = links.friends[0].link_list

// Earlier friends choose first, so a newcomer never changes anyone else's postmark.
const taken = new Set(rows.map((row) => pinned(bareHost(row.link))))

export const friends: (Friend & { avatar: string })[] = rows
  .map((row, order) => ({ row, order }))
  .sort((a, b) => a.row.since.localeCompare(b.row.since) || a.order - b.order)
  .map(({ row }, i) => {
    const host = bareHost(row.link)
    const { motif, ink } = lookFor({ name: row.name, intro: row.intro, host }, taken)
    taken.add(motif)
    return {
      i,
      name: row.name,
      label: row.label,
      url: row.link,
      host,
      intro: row.intro,
      since: row.since,
      note: row.note ?? '',
      avatar: row.avatar,
      motif,
      ink
    }
  })
