// Pure text helpers shared by /api/search.json (matching, excerpts) and the
// search page (highlighting), so what matches is exactly what gets marked.

const EXCERPT_LENGTH = 150
/** How far before the hit an excerpt may start. */
const EXCERPT_LEAD = 48

export function tokenize(query: string): string[] {
  const normalized = query.toLowerCase().trim()
  if (normalized.length < 2) return []
  return [...new Set(normalized.split(/\s+/))]
}

/**
 * Global, case-insensitive pattern for one or more terms.
 * Latin terms of up to three letters only match at the start of a word:
 * otherwise "ai" hits "email" and "rag" hits "storage".
 */
export function termPattern(terms: string[]): RegExp {
  const sources = [...terms]
    .sort((a, b) => b.length - a.length)
    .map((term) => {
      const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      return /^[a-z0-9]{1,3}$/.test(term) ? `(?<![a-z0-9])${escaped}` : escaped
    })
  return new RegExp(sources.join('|'), 'gi')
}

export type TextSegment = { text: string; hit: boolean }

export function splitByTerms(text: string, terms: string[]): TextSegment[] {
  if (terms.length === 0) return text ? [{ text, hit: false }] : []
  const segments: TextSegment[] = []
  let last = 0
  for (const match of text.matchAll(termPattern(terms))) {
    if (match.index > last) segments.push({ text: text.slice(last, match.index), hit: false })
    segments.push({ text: match[0], hit: true })
    last = match.index + match[0].length
  }
  if (last < text.length) segments.push({ text: text.slice(last), hit: false })
  return segments
}

const TAG = /<\/?[A-Za-z](?:"[^"]*"|'[^']*'|\{(?:[^{}]|\{[^{}]*\})*\}|[^>"'{}])*>/g
const ENTITIES: Record<string, string> = {
  '&lt;': '<',
  '&gt;': '>',
  '&amp;': '&',
  '&quot;': '"',
  '&nbsp;': ' '
}

/** Markdown/MDX source → plain text, one block (paragraph, heading, list item, row) per line. */
export function markdownToBlocks(source: string): string[] {
  const codeSpans: string[] = []
  const text = source
    .replace(/\r\n/g, '\n')
    .replace(/^[ \t]*(`{3,}|~{3,})[^\n]*\n[\s\S]*?^[ \t]*\1[ \t]*$/gm, '\n\n')
    // Inline code is literal text: keep it away from the tag/emphasis rules.
    .replace(/(`+)([^`\n]+)\1/g, (_, _ticks, code: string) => {
      codeSpans.push(code.trim())
      return `\u0000${codeSpans.length - 1}\u0000`
    })
    .replace(/<!--[\s\S]*?-->|\{\/\*[\s\S]*?\*\/\}/g, '')
    .replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/gi, '\n\n')
    .replace(/^import\s[^\n]*$/gm, '')
    .replace(/^export\s[^\n]*$/gm, '')
    .replace(/\$\$[\s\S]*?\$\$/g, ' ')
    .replace(/!\[[^\]]*]\([^)]*\)/g, ' ')
    .replace(/\[\^[^\]]+]:?/g, '')
    .replace(/\[([^\]]+)]\([^)]*\)/g, '$1')
    .replace(/<(https?:\/\/[^>\s]+)>/g, '$1')
    .replace(
      /<\/?(?:p|div|li|ul|ol|dt|dd|h[1-6]|figure|figcaption|section|br|[A-Z])[^<>]*>/g,
      (tag) => `\n\n${tag}\n\n`
    )
    .replace(TAG, '')
    .replace(/\{\s*(['"])(.*?)\1\s*\}/g, '$2')

  const blocks: string[] = []
  let current = ''
  const flush = () => {
    const block = current
      .replace(/\*+|~~/g, '')
      .replace(/\s*\|\s*/g, ' · ')
      .replace(/(^|[^\w])_+([^_\n]+)_+(?!\w)/g, '$1$2')
      .replace(/&(?:lt|gt|amp|quot|nbsp);/g, (entity) => ENTITIES[entity])
      .replace(/\u0000(\d+)\u0000/g, (_, index) => codeSpans[Number(index)])
      .replace(/\s+/g, ' ')
      .trim()
    if (/[\p{L}\p{N}]/u.test(block)) blocks.push(block)
    current = ''
  }

  for (const raw of text.split('\n')) {
    let line = raw.trim().replace(/^(?:>\s*)+/, '')
    // Blank lines, thematic breaks, table rules, directive fences, callout labels.
    if (!line || /^[-*_=|:\s]+$/.test(line) || /^:::/.test(line) || /^\[![A-Z]+]$/.test(line)) {
      flush()
      continue
    }
    if (line.startsWith('|')) {
      flush()
      current = line
        .split(/(?<!\\)\|/)
        .map((cell) => cell.trim())
        .filter(Boolean)
        .join(' · ')
      flush()
      continue
    }
    const heading = /^#{1,6}\s+/.exec(line)
    if (heading || /^(?:[-*+]|\d+[.)])\s+/.test(line)) flush()
    line = line.replace(/^#{1,6}\s+|^(?:[-*+]|\d+[.)])\s+(?:\[[ xX]]\s+)?/, '')
    current += current ? ` ${line}` : line
    if (heading) flush()
  }
  flush()
  return blocks
}

/** Best matching block, trimmed to sentence (or at least word) boundaries around the hit. */
export function makeExcerpt(blocks: string[], terms: string[]): string {
  const patterns = terms.map((term) => termPattern([term]))
  let best = ''
  let bestScore = 0
  for (const block of blocks) {
    const matched = patterns.filter((pattern) => block.search(pattern) >= 0).length
    if (!matched) continue
    // More distinct terms first; then prefer prose over headings and labels.
    const score = matched * 2 + (block.length >= 40 ? 1 : 0)
    if (score > bestScore) {
      best = block
      bestScore = score
    }
  }
  if (!best) return ''

  const hit = best.search(termPattern(terms))
  const start = excerptStart(best, hit)
  const end = excerptEnd(best, start, hit)
  // An ellipsis marks a cut inside a sentence; whole sentences stand on their own.
  const prefix = start === 0 || endsSentence(best.slice(0, start)) ? '' : '…'
  const suffix = end === best.length || endsSentence(best.slice(0, end)) ? '' : '…'
  return `${prefix}${best.slice(start, end).trim()}${suffix}`
}

const SENTENCE_END = /[。！？!?；;]["'”’」』）)]*|\.\s/g
const CLAUSE_END = /[，,、：:—]["'”’」』）)]*|\s/g

function endsSentence(text: string): boolean {
  return /(?:[。！？!?；;]["'”’」』）)]*|\.)\s*$/.test(text)
}

function lastBoundary(text: string, pattern: RegExp): number {
  let boundary = -1
  for (const match of text.matchAll(pattern)) boundary = match.index + match[0].length
  return boundary
}

function excerptStart(text: string, hit: number): number {
  // Short run-up: the block's own beginning is the cleanest start.
  if (hit <= EXCERPT_LEAD) return 0
  const from = hit - EXCERPT_LEAD
  const lead = text.slice(from, hit)
  const sentence = lastBoundary(lead, SENTENCE_END)
  if (sentence >= 0) return from + sentence
  const clause = lead.matchAll(CLAUSE_END).next().value
  return clause ? from + clause.index + clause[0].length : from
}

function excerptEnd(text: string, start: number, hit: number): number {
  const limit = start + EXCERPT_LENGTH
  if (text.length <= limit) return text.length
  // Never cut before the hit has had some room to be read.
  const floor = Math.max(hit + 24, start + EXCERPT_LENGTH * 0.6) - start
  const window = text.slice(start, limit)
  for (const pattern of [SENTENCE_END, CLAUSE_END]) {
    const boundary = lastBoundary(window, pattern)
    if (boundary >= floor) return start + boundary
  }
  return limit
}
