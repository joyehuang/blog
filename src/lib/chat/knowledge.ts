import GithubSlugger from 'github-slugger'

/**
 * What Jojo knows, as plain data: documents split into sections, a small BM25
 * index over them, and a page reader. Pure (no Astro imports) so it can be
 * tested on fixtures; `docs.ts` feeds it the site's own content.
 */
export type Lang = 'zh' | 'en'
export type DocKind = 'blog' | 'notes' | 'thoughts' | 'talks' | 'lab' | 'page'

export interface Doc {
  /** site path as visitors open it, e.g. `/blog/x/post` or `/talks#x` */
  path: string
  kind: DocKind
  lang: Lang
  title: string
  description?: string
  /** YYYY-MM-DD; absent for standing pages */
  date?: string
  tags?: string[]
  /** markdown (articles) or cleaned page source (standing pages) */
  body: string
  /** shared by a zh original and its en mirror */
  key: string
}

interface Section {
  doc: Doc
  heading: string
  /** heading anchor; empty for text before the first heading */
  slug: string
  text: string
  tf: Map<string, number>
  len: number
}

export interface SearchHit {
  path: string
  title: string
  kind: DocKind
  date?: string
  description?: string
  sections: { heading: string; url: string; excerpt: string }[]
}

export interface PageRead {
  path: string
  title: string
  date?: string
  text: string
  /** set when there is more: pass it back as `offset` */
  nextOffset?: number
  outline: { heading: string; url: string }[]
}

const FENCE = /^\s*(```|~~~)/

/** Drops MDX machinery (imports, component tags) but never touches code fences. */
export function stripMdx(body: string): string {
  const parts: string[] = []
  let prose: string[] = []
  let fence = ''
  const flush = () => {
    if (!prose.length) return
    parts.push(
      prose
        .join('\n')
        .replace(/^import\s[^\n]*$/gm, '')
        .replace(/^export\s[^\n]*$/gm, '')
        .replace(/\{\/\*[\s\S]*?\*\/\}/g, '')
        .replace(/<!--[\s\S]*?-->/g, '')
        .replace(/<(style|script|svg)\b[\s\S]*?<\/\1>/gi, '')
        .replace(/<\/?[A-Za-z][\w.]*(?:\s(?:=>|[^<>])*)?\/?>/g, '')
        .replace(/!\[([^\]]*)\]\([^)]*\)/g, (_, alt: string) => (alt ? `[图：${alt}]` : ''))
    )
    prose = []
  }
  for (const line of body.split('\n')) {
    const mark = line.match(FENCE)?.[1] ?? ''
    if (fence) {
      parts.push(line)
      if (mark === fence) fence = ''
    } else if (mark) {
      flush()
      parts.push(line)
      fence = mark
    } else prose.push(line)
  }
  flush()
  return parts
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

/** An .astro page's source reduced to what a reader (or a model) needs. */
export function stripAstro(source: string): string {
  const template = source.replace(/^---\n[\s\S]*?\n---\n/, '')
  return template
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, '')
    .replace(/<(style|script|svg)\b[\s\S]*?<\/\1>/gi, '')
    .replace(
      /\s(?:class|style|target|rel|loading|decoding|width|height|sizes|role|tabindex|slot|client:\w+|data-[\w-]+|aria-[\w-]+)(?:=(?:'[^']*'|"[^"]*"|\{[^{}]*\}))?(?=[\s/>])/g,
      ''
    )
    .replace(/class:list=\{[^{}]*\}/g, '')
    .replace(/<\/?(?:div|span|section|p|li|ul|ol|strong|small|br|Fragment)\s*\/?>/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\s*\n\s*/g, '\n')
    .trim()
}

const plainHeading = (raw: string) =>
  raw
    .replace(/\s+#+\s*$/, '')
    .replace(/<[^>]+>/g, '')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/(\*\*|__|`)/g, '')
    .replace(/(^|\W)[*_](\S[^*_]*)[*_](?=\W|$)/g, '$1$2')
    .trim()

/** Splits a document at its headings; anchors match the ids Astro renders. */
export function splitSections(doc: Pick<Doc, 'body'>): Omit<Section, 'doc' | 'tf' | 'len'>[] {
  const slugger = new GithubSlugger()
  const out = [{ heading: '', slug: '', text: '' }]
  let fence = ''
  for (const line of doc.body.split('\n')) {
    const mark = line.match(FENCE)?.[1] ?? ''
    if (fence) {
      if (mark === fence) fence = ''
    } else if (mark) fence = mark
    else {
      const h = line.match(/^#{1,6}\s+(.+)$/)
      if (h) {
        const heading = plainHeading(h[1])
        // Astro drops one trailing dash (headings that end in an emoji)
        out.push({ heading, slug: slugger.slug(heading).replace(/-$/, ''), text: '' })
        continue
      }
    }
    out[out.length - 1].text += line + '\n'
  }
  return out.map((s) => ({ ...s, text: s.text.trim() })).filter((s) => s.text || s.heading)
}

// question glue that would otherwise match every article
const STOP = new Set(
  (
    '什么 怎么 么样 怎样 如何 为什 哪里 哪些 哪个 哪篇 可以 这个 那个 一个 一下 这篇 我们 你们 他们 就是 还是 但是 因为 所以 如果 没有 不是 有没 ' +
    'the and for are was were with that this from what how why who when where which does did can you your about into not have has'
  ).split(' ')
)

/** Latin words plus CJK bigrams; good enough for a bilingual site, no dictionary. */
export function tokenize(text: string): string[] {
  const lower = text.toLowerCase()
  const out: string[] = []
  for (const m of lower.matchAll(/[a-z0-9][a-z0-9+#]*(?:[._-][a-z0-9]+)*/g)) {
    const word = m[0]
    if (word.length < 2) continue
    out.push(word)
    const pieces = word.split(/[._-]/)
    if (pieces.length > 1) out.push(...pieces.filter((p) => p.length > 1))
  }
  for (const m of lower.matchAll(/[\u4e00-\u9fff]+/g)) {
    const run = m[0]
    for (let i = 0; i < run.length - 1; i++) out.push(run.slice(i, i + 2))
  }
  return out.filter((t) => !STOP.has(t))
}

export function normalizePath(input: string): { path: string; hash: string } | null {
  try {
    const u = new URL(input.trim(), 'https://www.joyehuang.me')
    if (!/^(www\.)?joyehuang\.me$/.test(u.hostname)) return null
    return {
      path: decodeURI(u.pathname).replace(/\/+$/, '') || '/',
      hash: decodeURIComponent(u.hash.slice(1))
    }
  } catch {
    return null
  }
}

const READ_CHARS = 14000
const EXCERPT = 420
const K1 = 1.2
const B = 0.6

export class Knowledge {
  readonly docs: Doc[]
  private sections: Section[] = []
  private postings = new Map<string, number[]>()
  private avgLen = 1
  private byPath = new Map<string, Doc>()

  constructor(docs: Doc[]) {
    this.docs = [...docs].sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''))
    for (const doc of this.docs) {
      this.byPath.set(doc.path, doc)
      const head = tokenize(`${doc.title} ${(doc.tags ?? []).join(' ')}`)
      const about = tokenize(doc.description ?? '')
      for (const s of splitSections(doc)) {
        const tf = new Map<string, number>()
        const add = (tokens: string[], w: number) => {
          for (const t of tokens) tf.set(t, (tf.get(t) ?? 0) + w)
        }
        const text = tokenize(s.text)
        add(text, 1)
        add(tokenize(s.heading), 4)
        add(head, 3)
        add(about, 1.5)
        const id = this.sections.push({ ...s, doc, tf, len: text.length }) - 1
        for (const t of tf.keys()) {
          const list = this.postings.get(t)
          if (list) list.push(id)
          else this.postings.set(t, [id])
        }
      }
    }
    this.avgLen =
      this.sections.reduce((n, s) => n + s.len, 0) / Math.max(1, this.sections.length) || 1
  }

  /** What a reader in `lang` should see: their language, plus originals with no mirror. */
  visible(lang: Lang): Doc[] {
    const own = new Set(this.docs.filter((d) => d.lang === lang).map((d) => d.key))
    return this.docs.filter((d) => d.lang === lang || (lang === 'en' && !own.has(d.key)))
  }

  get(path: string): Doc | undefined {
    const p = normalizePath(path)
    if (!p) return
    return (p.hash && this.byPath.get(`${p.path}#${p.hash}`)) || this.byPath.get(p.path)
  }

  search(query: string, lang: Lang, kind?: DocKind, limit = 6): SearchHit[] {
    const allowed = new Set(this.visible(lang).filter((d) => !kind || d.kind === kind))
    const scores = new Map<number, number>()
    const N = this.sections.length
    for (const term of new Set(tokenize(query))) {
      const list = this.postings.get(term)
      if (!list) continue
      const idf = Math.log(1 + (N - list.length + 0.5) / (list.length + 0.5))
      for (const id of list) {
        const s = this.sections[id]
        if (!allowed.has(s.doc)) continue
        const tf = s.tf.get(term)!
        const norm = K1 * (1 - B + (B * s.len) / this.avgLen)
        scores.set(id, (scores.get(id) ?? 0) + (idf * tf * (K1 + 1)) / (tf + norm))
      }
    }
    // a document ranks by its best section plus a little for the runners-up
    const perDoc = new Map<Doc, [number, Section][]>()
    for (const [id, score] of scores) {
      const s = this.sections[id]
      const list = perDoc.get(s.doc)
      if (list) list.push([score, s])
      else perDoc.set(s.doc, [[score, s]])
    }
    return [...perDoc]
      .map(([doc, list]) => {
        list.sort((a, b) => b[0] - a[0])
        const score = list[0][0] + 0.25 * (list[1]?.[0] ?? 0) + 0.1 * (list[2]?.[0] ?? 0)
        return { doc, list, score }
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(({ doc, list }) => ({
        path: doc.path,
        title: doc.title,
        kind: doc.kind,
        date: doc.date,
        description: doc.description,
        sections: list.slice(0, 2).map(([, s]) => ({
          heading: s.heading,
          url: sectionUrl(doc, s.slug),
          excerpt: excerpt(s.text, query)
        }))
      }))
  }

  read(path: string, offset = 0): PageRead | null {
    const doc = this.get(path)
    if (!doc) return null
    const hash = normalizePath(path)?.hash
    const sections = splitSections(doc)
    let from = Math.max(0, Math.floor(offset) || 0)
    let body = doc.body
    if (!from && hash && !doc.path.includes('#')) {
      const i = sections.findIndex((s) => s.slug === hash)
      if (i > 0) {
        // start the read at that heading, keep going to the end of the page
        const at = headingIndex(doc.body, i, sections)
        if (at > 0) from = at
      }
    }
    body = doc.body.slice(from, from + READ_CHARS)
    const end = from + body.length
    return {
      path: doc.path,
      title: doc.title,
      date: doc.date,
      text: body,
      ...(end < doc.body.length ? { nextOffset: end } : {}),
      outline: sections
        .filter((s) => s.heading)
        .slice(0, 60)
        .map((s) => ({ heading: s.heading, url: sectionUrl(doc, s.slug) }))
    }
  }

  /** A link Jojo may show: an existing page, minus an anchor that isn't on it. */
  resolve(url: string): string | null {
    const doc = this.get(url)
    if (!doc) return null
    const hash = normalizePath(url)?.hash
    if (!hash || doc.path.includes('#')) return doc.path
    const real =
      doc.kind === 'page'
        ? new RegExp(`\\bid=['"]${hash.replace(/[^\w\u4e00-\u9fff-]/g, '')}['"]`).test(doc.body)
        : splitSections(doc).some((s) => s.slug === hash)
    return real ? `${doc.path}#${hash}` : doc.path
  }
}

function sectionUrl(doc: Doc, slug: string) {
  return slug && doc.kind !== 'page' && !doc.path.includes('#') ? `${doc.path}#${slug}` : doc.path
}

/** Character position of the n-th section's heading line. */
function headingIndex(
  body: string,
  n: number,
  sections: { heading: string; slug: string }[]
): number {
  let seen = sections[0]?.heading ? -1 : 0
  let fence = ''
  let pos = 0
  for (const line of body.split('\n')) {
    const mark = line.match(FENCE)?.[1] ?? ''
    if (fence) {
      if (mark === fence) fence = ''
    } else if (mark) fence = mark
    else if (/^#{1,6}\s+.+$/.test(line) && ++seen === n) return pos
    pos += line.length + 1
  }
  return -1
}

/** The densest window of a section for this query. */
function excerpt(text: string, query: string): string {
  if (text.length <= EXCERPT) return text
  const terms = [...new Set(tokenize(query))]
  const lower = text.toLowerCase()
  let best = 0
  let bestScore = -1
  for (let i = 0; i < text.length; i += EXCERPT / 3) {
    const win = lower.slice(i, i + EXCERPT)
    const score = terms.reduce((n, t) => n + (win.includes(t) ? 1 : 0), 0)
    if (score > bestScore) {
      bestScore = score
      best = i
    }
  }
  best = Math.floor(best)
  return `${best ? '…' : ''}${text.slice(best, best + EXCERPT).trim()}${best + EXCERPT < text.length ? '…' : ''}`
}
