import { LIMITS, type ChatRequest, type ChatStreamEvent } from '@/lib/chat/protocol'
import { JOJO_KEYS } from '@/lib/jojo/keys'

import {
  reduceChat,
  type ChatAdapter,
  type ChatContext,
  type ChatEvent,
  type ChatMessage,
  type ChatState
} from './types'

const ENDPOINT = '/api/chat'
const KEEP = 40

/** Asks the server whether chat is switched on. Any problem means no. */
export async function chatAvailable(fetcher: typeof fetch = fetch): Promise<boolean> {
  try {
    const r = await fetcher(ENDPOINT, { headers: { accept: 'application/json' } })
    return r.ok && (await r.json()).available === true
  } catch {
    return false
  }
}

function restore(storage: Storage | undefined): ChatMessage[] {
  try {
    const saved = JSON.parse(storage?.getItem(JOJO_KEYS.chat) ?? '[]')
    if (!Array.isArray(saved)) return []
    return saved
      .filter(
        (m) =>
          m && (m.role === 'visitor' || m.role === 'jojo') && typeof m.text === 'string' && m.text
      )
      .slice(-KEEP)
  } catch {
    return []
  }
}

/**
 * Talks to `/api/chat`. The conversation lives in this tab only (it follows
 * the visitor from page to page and is gone when the tab closes); the server
 * keeps nothing. Phases come from what the stream actually reported.
 */
export function createSiteChat({
  fetcher = (...args: Parameters<typeof fetch>) => fetch(...args),
  storage = safeSession()
}: {
  fetcher?: (...args: Parameters<typeof fetch>) => Promise<Response>
  storage?: Storage
} = {}): ChatAdapter {
  let state: ChatState = { phase: 'idle', messages: restore(storage), notice: null }
  const listeners = new Set<(s: ChatState) => void>()
  let running: AbortController | null = null
  let settle: ReturnType<typeof setTimeout> | undefined

  const set = (next: ChatState) => {
    state = next
    for (const l of listeners) l(state)
  }
  const dispatch = (ev: ChatEvent) => set(reduceChat(state, ev))
  const save = () => {
    try {
      const done = state.messages.filter((m) => m.text).slice(-KEEP)
      if (done.length) storage?.setItem(JOJO_KEYS.chat, JSON.stringify(done))
      else storage?.removeItem(JOJO_KEYS.chat)
    } catch {
      // storage full or blocked: the conversation just won't survive navigation
    }
  }
  /** edits the answer being written */
  const answer = (fn: (m: ChatMessage) => ChatMessage) => {
    const last = state.messages.at(-1)
    if (last?.role !== 'jojo') return
    set({ ...state, messages: [...state.messages.slice(0, -1), fn(last)] })
  }

  const send = async (input: string, context: ChatContext) => {
    const text = input.trim().slice(0, LIMITS.question)
    if (!text || state.phase === 'working') return
    clearTimeout(settle)
    const abort = (running = new AbortController())
    const before = state.messages.filter((m) => m.text)
    // asking the same thing again after a failure replaces the failed attempt
    const failedAt = before.at(-1)?.partial ? -2 : -1
    const failed = state.phase === 'error' && before.at(failedAt)
    if (failed && failed.role === 'visitor' && failed.text === text) before.splice(failedAt)
    const history = [...before, { role: 'visitor' as const, text }]
    set({ ...state, messages: [...history, { role: 'jojo', text: '', steps: [] }] })
    dispatch({ type: 'sent' })
    save()

    const body: ChatRequest = {
      lang: context.lang,
      page: context.page,
      selection: context.selection?.slice(0, LIMITS.selection),
      messages: history
        .slice(-LIMITS.history - 1)
        .map((m) => ({ role: m.role, text: m.text.slice(0, LIMITS.answer) }))
    }
    let finished = false
    let failure: ChatState['notice'] = null
    try {
      const r = await fetcher(ENDPOINT, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
        signal: abort.signal
      })
      if (r.status === 429) failure = 'rate_limited'
      else if (!r.ok || !r.body) failure = r.status === 503 ? 'unreachable' : 'failed'
      else {
        for await (const ev of lines(r.body)) {
          if (abort.signal.aborted) break
          if (ev.type === 'delta') answer((m) => ({ ...m, text: m.text + ev.text }))
          else if (ev.type === 'reset') answer((m) => ({ ...m, text: '' }))
          else if (ev.type === 'step')
            answer((m) => ({
              ...m,
              steps: [...(m.steps ?? []), { tool: ev.tool, label: ev.label }]
            }))
          else if (ev.type === 'done') finished = true
          else if (ev.type === 'error') failure = ev.code
        }
        if (!finished && !failure) failure = 'failed'
      }
    } catch {
      failure = 'unreachable'
    }
    if (running !== abort) return // cleared or disposed meanwhile
    running = null
    if (finished) dispatch({ type: 'answered' })
    else {
      answer((m) => ({ ...m, partial: true }))
      if (!state.messages.at(-1)?.text) set({ ...state, messages: state.messages.slice(0, -1) })
      // stopping is the visitor's choice, not an error
      if (abort.signal.aborted) set({ ...state, phase: 'idle', notice: null })
      else dispatch({ type: 'failed', notice: failure })
    }
    save()
    if (state.phase === 'success') settle = setTimeout(() => dispatch({ type: 'settled' }), 2400)
  }

  return {
    id: 'site',
    capabilities: Object.freeze({ compose: true }),
    getState: () => state,
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    send,
    stop: () => running?.abort(),
    clear() {
      const r = running
      running = null
      r?.abort()
      clearTimeout(settle)
      set({ phase: 'idle', messages: [], notice: null })
      save()
    },
    dispose() {
      const r = running
      running = null
      r?.abort()
      clearTimeout(settle)
      listeners.clear()
    }
  }
}

function safeSession(): Storage | undefined {
  try {
    return globalThis.sessionStorage
  } catch {
    return undefined
  }
}

async function* lines(body: ReadableStream<Uint8Array>): AsyncGenerator<ChatStreamEvent> {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  try {
    for (;;) {
      const { value, done } = await reader.read()
      if (done) return
      buffer += decoder.decode(value, { stream: true })
      const parts = buffer.split('\n')
      buffer = parts.pop() ?? ''
      for (const p of parts) if (p) yield JSON.parse(p)
    }
  } finally {
    await reader.cancel().catch(() => {})
  }
}
