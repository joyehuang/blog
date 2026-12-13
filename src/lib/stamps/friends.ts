/** Friends of the site in order of arrival, read from public/links.json at build time. */
import links from 'public/links.json'

import { lookFor } from './marks'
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

export const friends: (Friend & { avatar: string })[] = rows
  .map((row, order) => ({ row, order }))
  .sort((a, b) => a.row.since.localeCompare(b.row.since) || a.order - b.order)
  .map(({ row }, i) => {
    const host = bareHost(row.link)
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
      ...lookFor(host, i)
    }
  })
