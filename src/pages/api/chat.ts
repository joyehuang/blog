import type { APIRoute } from 'astro'
import { runAgent } from '@/lib/chat/agent'
import { knowledge } from '@/lib/chat/docs'
import {
  allowQuestion,
  limitsFromEnv,
  memoryCounter,
  postgresCounter,
  type Counter
} from '@/lib/chat/limits'
import { LIMITS, parseChatRequest, type ChatStreamEvent } from '@/lib/chat/protocol'

export const prerender = false

const DEADLINE_MS = 50_000
const env = process.env

let counter: Counter | undefined
/** Without a database there is no shared cap, so production stays closed. */
function getCounter(): Counter | undefined {
  const connection = env.DATABASE_URL ?? env.POSTGRES_URL ?? env.POSTGRES_URL_NON_POOLING
  if (connection) return (counter ??= postgresCounter(connection))
  if (import.meta.env.DEV) return (counter ??= memoryCounter())
  return undefined
}

function setup() {
  const key = env.DEEPSEEK_API_KEY
  const count = getCounter()
  return env.JOJO_CHAT !== '0' && key && count ? { key, count } : null
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff'
    }
  })

/** The dock asks this before it shows an input box. */
export const GET: APIRoute = () => json({ available: !!setup() })

export const POST: APIRoute = async ({ request, clientAddress }) => {
  const ready = setup()
  if (!ready) return json({ error: 'unreachable' }, 503)
  // browsers always send Origin on POST; other sites don't get to use this
  const origin = request.headers.get('origin')
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host')
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== host)
    return json({ error: 'forbidden' }, 403)

  const raw = await request.text()
  if (raw.length > LIMITS.body) return json({ error: 'invalid' }, 413)
  let body: unknown
  try {
    body = JSON.parse(raw)
  } catch {
    return json({ error: 'invalid' }, 400)
  }
  const chat = parseChatRequest(body)
  if (!chat) return json({ error: 'invalid' }, 400)

  // Vercel sets x-vercel-forwarded-for itself; x-forwarded-for can be forged
  const ip = request.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim() || clientAddress
  try {
    if (!(await allowQuestion(ip, ready.key, limitsFromEnv(env), ready.count)))
      return json({ error: 'rate_limited' }, 429)
  } catch (e) {
    console.error('[jojo-chat] usage counter failed', e)
    return json({ error: 'unreachable' }, 503)
  }

  const abort = new AbortController()
  const signal = AbortSignal.any([abort.signal, request.signal, AbortSignal.timeout(DEADLINE_MS)])
  const encoder = new TextEncoder()
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (e: ChatStreamEvent) => {
        if (!abort.signal.aborted) controller.enqueue(encoder.encode(JSON.stringify(e) + '\n'))
      }
      try {
        for await (const event of runAgent(chat, { kb: await knowledge(), key: ready.key, signal }))
          send(event)
      } catch (e) {
        // the question itself is never logged
        if (!abort.signal.aborted)
          console.error('[jojo-chat] failed:', e instanceof Error ? e.message : 'unknown')
        send({ type: 'error', code: 'failed' })
      }
      if (!abort.signal.aborted) controller.close()
    },
    cancel() {
      abort.abort()
    }
  })
  return new Response(stream, {
    headers: {
      'content-type': 'application/x-ndjson; charset=utf-8',
      'cache-control': 'no-store',
      'x-accel-buffering': 'no',
      'x-content-type-options': 'nosniff'
    }
  })
}
