import { createHmac, randomBytes } from 'node:crypto'

export interface FriendLinkSubmission {
  name: string
  intro: string
  link: string
  avatar: string
}

export interface ValidationResult {
  ok: true
  data: FriendLinkSubmission
}

export interface ValidationError {
  ok: false
  message: string
}

const CONTROL_CHARS = /[\x00-\x1f\x7f]/
const FORBIDDEN_HOST_SUFFIXES = /\.(localhost|local|internal|test|invalid|arpa)$/i
const IPV4_RE = /^(\d{1,3}\.){3}\d{1,3}$/

function isForbiddenLiteralIp(hostname: string): boolean {
  const bare = hostname.toLowerCase().replace(/^\[|\]$/g, '')
  if (bare.includes(':')) return true // IPv6 literal
  if (IPV4_RE.test(bare)) return true // IPv4 literal (WHATWG URL normalizes decimal/hex/octal IPv4 to dotted quad)
  return false
}

export function normalizePublicUrl(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const raw = value.trim()
  if (!raw || raw.length > 2048 || /[\x00-\x20\x7f\\]/.test(raw)) return null
  const withScheme = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`
  let u: URL
  try {
    u = new URL(withScheme)
  } catch {
    return null
  }
  if (u.protocol !== 'http:' && u.protocol !== 'https:') return null
  if (u.username || u.password || u.port) return null
  const host = u.hostname.toLowerCase()
  if (!host || !host.includes('.') || host.endsWith('.')) return null
  if (host === 'localhost' || FORBIDDEN_HOST_SUFFIXES.test(host)) return null
  if (isForbiddenLiteralIp(host)) return null
  u.hash = ''
  return u.href
}

export function canonicalUrlKey(url: string): string {
  const u = new URL(url)
  const host = u.hostname.toLowerCase().replace(/^www\./, '')
  const path = u.pathname.replace(/\/+$/, '')
  return `${host}${path}${u.search}`
}

export function validateFriendLinkSubmission(
  payload: unknown
): ValidationResult | ValidationError {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { ok: false, message: '提交数据格式不正确，请重试。' }
  }
  const obj = payload as Record<string, unknown>
  const name = typeof obj.name === 'string' ? obj.name.replace(/\s+/g, ' ').trim() : ''
  const introSource = typeof obj.intro === 'string' ? obj.intro : obj.desc
  const intro =
    typeof introSource === 'string' ? introSource.replace(/\s+/g, ' ').trim() : ''

  if (!name || name.length > 60 || CONTROL_CHARS.test(name)) {
    return { ok: false, message: '请填写有效的站点名字（最多 60 个字符）。' }
  }
  if (!intro || intro.length > 200 || CONTROL_CHARS.test(intro)) {
    return { ok: false, message: '请填写有效的一句话介绍（最多 200 个字符）。' }
  }

  const link = normalizePublicUrl(obj.link)
  if (!link) {
    return { ok: false, message: '请填写可公开访问的 http/https 站点网址。' }
  }

  const avatar = normalizePublicUrl(obj.avatar)
  if (!avatar) {
    return { ok: false, message: '请填写可公开访问的 http/https 头像图片地址。' }
  }

  return {
    ok: true,
    data: { name, intro, link, avatar }
  }
}

export function signWebhookPayload(
  secret: string,
  rawBody: string,
  timestamp = String(Date.now()),
  nonce = randomBytes(16).toString('hex')
) {
  const signature = createHmac('sha256', secret)
    .update(`${timestamp}.${nonce}.${rawBody}`)
    .digest('hex')
  return {
    timestamp,
    nonce,
    signature: `sha256=${signature}`
  }
}

export class SlidingWindowLimiter {
  private hits = new Map<string, number[]>()

  constructor(
    private readonly maxHits: number,
    private readonly windowMs: number
  ) {}

  allow(key: string, now = Date.now()): boolean {
    const cutoff = now - this.windowMs
    const recent = (this.hits.get(key) ?? []).filter((t) => t > cutoff)
    if (recent.length >= this.maxHits) {
      this.hits.set(key, recent)
      return false
    }
    recent.push(now)
    this.hits.set(key, recent)
    if (this.hits.size > 2000) {
      for (const [k, list] of this.hits) {
        if (!list.some((t) => t > cutoff)) this.hits.delete(k)
      }
    }
    return true
  }
}
