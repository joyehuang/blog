import { getCollection } from 'astro:content'
import type { Lang } from '@/i18n/ui'

export type SearchCollection = 'blog' | 'notes' | 'thoughts'

export type SearchDoc = {
  collection: SearchCollection
  title: string
  description?: string
  url: string
  date: string
  tags: string[]
  /** Raw markdown/MDX source. */
  source: string
}

type Entry = {
  id: string
  body?: string
  data: {
    title: string
    description?: string
    tags: string[]
    translationKey?: string
    date?: Date
    publishDate?: Date
  }
}

function toDocs(collection: SearchCollection, entries: Entry[], lang: Lang): SearchDoc[] {
  return entries.map(({ id, body, data }) => ({
    collection,
    title: data.title,
    description: data.description,
    // en 集合的路由用 translationKey（.en 文件名 slug 化后不是合法路由）
    url:
      lang === 'en'
        ? `/en/${collection}/${encodeURI(data.translationKey!)}`
        : `/${collection}/${encodeURI(id)}`,
    date: (data.publishDate ?? data.date)!.toISOString().slice(0, 10),
    tags: data.tags,
    source: body ?? ''
  }))
}

export async function getSearchDocs(lang: Lang): Promise<SearchDoc[]> {
  if (lang === 'en') {
    const [blog, notes] = await Promise.all([
      getCollection('blogEn', ({ data }) => !data.draft && Boolean(data.translationKey)),
      getCollection('notesEn', ({ data }) => !data.draft && Boolean(data.translationKey))
    ])
    return [...toDocs('blog', blog, lang), ...toDocs('notes', notes, lang)]
  }

  const [blog, notes, thoughts] = await Promise.all([
    getCollection('blog', ({ data }) => !data.draft),
    getCollection('notes', ({ data }) => !data.draft),
    getCollection('thoughts', ({ data }) => !data.draft)
  ])
  return [
    ...toDocs('blog', blog, lang),
    ...toDocs('notes', notes, lang),
    ...toDocs('thoughts', thoughts, lang)
  ]
}
