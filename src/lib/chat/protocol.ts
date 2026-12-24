/** What the dock and `/api/chat` say to each other. Shared by both sides. */
export const LIMITS = {
  /** one question */
  question: 1000,
  /** one earlier answer sent back as context */
  answer: 4000,
  /** earlier messages sent back as context */
  history: 10,
  /** text the visitor had selected on the page */
  selection: 1500,
  body: 80_000
} as const

export interface ChatTurn {
  role: 'visitor' | 'jojo'
  text: string
}

export interface ChatRequest {
  lang: 'zh' | 'en'
  /** oldest first; the last one is the new question */
  messages: ChatTurn[]
  /** where the visitor is, e.g. `/blog/x/post` */
  page?: string
  selection?: string
}

/** One JSON object per line. */
export type ChatStreamEvent =
  /** what Jojo is doing right now; real tool calls only */
  | { type: 'step'; tool: 'search' | 'read'; label: string }
  | { type: 'delta'; text: string }
  /** drop the text so far: it was only thinking out loud before a tool call */
  | { type: 'reset' }
  | { type: 'done' }
  | { type: 'error'; code: ChatErrorCode }

export type ChatErrorCode = 'rate_limited' | 'unreachable' | 'failed'

const isText = (v: unknown, max: number): v is string =>
  typeof v === 'string' && v.trim().length > 0 && v.length <= max

/** Validates a request body; anything unexpected is refused, long history is trimmed. */
export function parseChatRequest(input: unknown): ChatRequest | null {
  if (!input || typeof input !== 'object') return null
  const b = input as Record<string, unknown>
  if (!Array.isArray(b.messages) || !b.messages.length || b.messages.length > 200) return null
  const messages: ChatTurn[] = []
  for (const m of b.messages.slice(-LIMITS.history - 1) as Record<string, unknown>[]) {
    if (!m || (m.role !== 'visitor' && m.role !== 'jojo')) return null
    if (typeof m.text !== 'string') return null
    const max = m.role === 'visitor' ? LIMITS.question : LIMITS.answer
    if (m.text.trim()) messages.push({ role: m.role, text: m.text.slice(0, max) })
  }
  const last = (b.messages as Record<string, unknown>[]).at(-1)!
  if (last.role !== 'visitor' || !isText(last.text, LIMITS.question)) return null
  return {
    lang: b.lang === 'en' ? 'en' : 'zh',
    messages,
    ...(isText(b.page, 300) && b.page.startsWith('/') ? { page: b.page } : {}),
    ...(isText(b.selection, LIMITS.selection) ? { selection: b.selection.trim() } : {})
  }
}
