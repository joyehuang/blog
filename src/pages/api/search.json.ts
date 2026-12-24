import type { APIRoute } from 'astro'
import { getSearchDocs, type SearchDoc } from '@/lib/search/docs'
import { makeExcerpt, markdownToBlocks, termPattern, tokenize } from '@/lib/search/text'

export const prerender = false

const MAX_RESULTS = 100

export type SearchResult = Omit<SearchDoc, 'source'> & {
  excerpt: string
  score: number
}

export const GET: APIRoute = async ({ url }) => {
  const query = (url.searchParams.get('q') ?? '').trim()
  const limit = clampLimit(Number(url.searchParams.get('limit') ?? 10))
  const lang = url.searchParams.get('lang') === 'en' ? 'en' : 'zh'
  const terms = tokenize(query)

  if (terms.length === 0) {
    return json({ query, results: [] })
  }

  const docs = await getSearchDocs(lang)
  const results = docs
    .map((doc) => scoreDoc(doc, terms))
    .filter((result): result is SearchResult => Boolean(result))
    .sort((a, b) => b.score - a.score || b.date.localeCompare(a.date))
    .slice(0, limit)

  return json({ query, results })
}

function json(payload: unknown) {
  return new Response(JSON.stringify(payload), {
    headers: {
      'cache-control': 'public, max-age=60, s-maxage=300',
      'content-type': 'application/json; charset=utf-8'
    }
  })
}

function clampLimit(limit: number) {
  if (!Number.isFinite(limit)) return 10
  return Math.max(1, Math.min(MAX_RESULTS, Math.floor(limit)))
}

function scoreDoc({ source, ...doc }: SearchDoc, terms: string[]): SearchResult | null {
  const blocks = markdownToBlocks(source)
  const body = blocks.join('\n')
  const description = doc.description ?? ''
  const tags = doc.tags.join('\n')

  let score = 0
  for (const term of terms) {
    const pattern = termPattern([term])
    const termScore =
      (doc.title.search(pattern) >= 0 ? 12 : 0) +
      (description.search(pattern) >= 0 ? 7 : 0) +
      (tags.search(pattern) >= 0 ? 5 : 0) +
      (body.match(pattern)?.length ?? 0)
    if (termScore === 0) return null
    score += termScore
  }

  // A hand-written summary that already contains every term beats any slice of the body.
  const summarised = terms.every((term) => description.search(termPattern([term])) >= 0)
  const excerpt = summarised
    ? description
    : makeExcerpt(blocks, terms) || description || blocks[0]?.slice(0, 120) || ''

  return { ...doc, excerpt, score }
}
