import { createHmac } from 'node:crypto'
import { neon } from '@neondatabase/serverless'

/**
 * Daily question caps: per visitor (hashed IP, never the address itself) and
 * for the whole site, so a script can't run up the model bill. Counts live in
 * the site's existing Postgres, because serverless instances share no memory.
 */
export interface Limits {
  perVisitor: number
  perSite: number
}
export type Counter = (key: string) => Promise<number>

const number = (value: string | undefined, fallback: number) => {
  const n = Number(value)
  return value && Number.isInteger(n) && n >= 0 ? n : fallback
}

export function limitsFromEnv(env: Record<string, string | undefined>): Limits {
  return {
    perVisitor: number(env.JOJO_CHAT_DAILY_PER_VISITOR, 30),
    perSite: number(env.JOJO_CHAT_DAILY_TOTAL, 1000)
  }
}

export async function allowQuestion(
  ip: string,
  secret: string,
  limits: Limits,
  count: Counter,
  now = new Date()
): Promise<boolean> {
  const day = now.toISOString().slice(0, 10)
  const who = createHmac('sha256', secret).update(`${day}:${ip}`).digest('hex').slice(0, 32)
  // the visitor's own cap first, so someone over it can't eat the site's quota
  if ((await count(`${day}:v:${who}`)) > limits.perVisitor) return false
  return (await count(`${day}:site`)) <= limits.perSite
}

export function memoryCounter(): Counter {
  const hits = new Map<string, number>()
  return async (key) => {
    const n = (hits.get(key) ?? 0) + 1
    hits.set(key, n)
    return n
  }
}

export function postgresCounter(connection: string): Counter {
  const sql = neon(connection)
  let ready: Promise<unknown> | undefined
  const prepare = async () => {
    await sql`CREATE TABLE IF NOT EXISTS jojo_chat_usage (
      key TEXT PRIMARY KEY,
      n INTEGER NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )`
    await sql`DELETE FROM jojo_chat_usage WHERE created_at < now() - interval '3 days'`
  }
  return async (key) => {
    ready ??= prepare().catch((e) => {
      ready = undefined
      throw e
    })
    await ready
    const rows = await sql`
      INSERT INTO jojo_chat_usage (key, n) VALUES (${key}, 1)
      ON CONFLICT (key) DO UPDATE SET n = jojo_chat_usage.n + 1
      RETURNING n`
    return Number(rows[0].n)
  }
}
