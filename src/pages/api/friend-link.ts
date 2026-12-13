import type { APIRoute } from 'astro'

import {
  canonicalUrlKey,
  signWebhookPayload,
  SlidingWindowLimiter,
  validateFriendLinkSubmission
} from '@/lib/friend-link/submit'

export const prerender = false

const MAX_BODY_BYTES = 8 * 1024
const ipLimiter = new SlidingWindowLimiter(5, 10 * 60 * 1000)
const urlLimiter = new SlidingWindowLimiter(2, 10 * 60 * 1000)

function json(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    }
  })
}

function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim()
    if (first) return first
  }
  return request.headers.get('x-real-ip')?.trim() || 'unknown'
}

export const POST: APIRoute = async ({ request }) => {
  const webhookUrl =
    import.meta.env.FRIEND_LINK_WEBHOOK_URL ?? process.env.FRIEND_LINK_WEBHOOK_URL
  const webhookSecret =
    import.meta.env.FRIEND_LINK_WEBHOOK_SECRET ?? process.env.FRIEND_LINK_WEBHOOK_SECRET

  if (!webhookUrl || !webhookSecret) {
    return json(
      { ok: false, status: 'unavailable', message: '友链自动受理服务尚未配置，请稍后再试。' },
      503
    )
  }

  const clientIp = getClientIp(request)
  if (!ipLimiter.allow(clientIp)) {
    return json(
      { ok: false, status: 'rate_limited', message: '提交过于频繁，请几分钟后再试。' },
      429
    )
  }

  let rawText: string
  try {
    const buf = new Uint8Array(await request.arrayBuffer())
    if (buf.byteLength > MAX_BODY_BYTES) {
      return json({ ok: false, status: 'invalid', message: '提交内容过大。' }, 413)
    }
    rawText = new TextDecoder().decode(buf)
  } catch {
    return json({ ok: false, status: 'invalid', message: '无法读取请求内容。' }, 400)
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(rawText)
  } catch {
    return json({ ok: false, status: 'invalid', message: '请求必须是合法的 JSON。' }, 400)
  }

  // Honeypot trap for bots: accept silently without forwarding to VPS.
  if (
    parsed &&
    typeof parsed === 'object' &&
    !Array.isArray(parsed) &&
    typeof (parsed as Record<string, unknown>).website === 'string' &&
    ((parsed as Record<string, unknown>).website as string).trim() !== ''
  ) {
    return json(
      {
        ok: true,
        status: 'accepted',
        message: '邮戳已寄出，系统将自动核验贵站友链并在通过后上线。'
      },
      202
    )
  }

  const validated = validateFriendLinkSubmission(parsed)
  if (!validated.ok) {
    return json({ ok: false, status: 'invalid', message: validated.message }, 400)
  }

  const urlKey = canonicalUrlKey(validated.data.link)
  if (!urlLimiter.allow(urlKey)) {
    return json(
      { ok: false, status: 'rate_limited', message: '该站点刚刚提交过申请，请稍候再试。' },
      429
    )
  }

  const forwardBody = JSON.stringify(validated.data)
  const signed = signWebhookPayload(webhookSecret, forwardBody)

  let upstream: Response
  try {
    upstream = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-fl-timestamp': signed.timestamp,
        'x-fl-nonce': signed.nonce,
        'x-fl-signature': signed.signature
      },
      body: forwardBody,
      signal: AbortSignal.timeout(12_000)
    })
  } catch {
    return json(
      { ok: false, status: 'upstream_error', message: '友链受理服务暂时繁忙，请稍后再试。' },
      502
    )
  }

  let upstreamData: Record<string, unknown> = {}
  try {
    upstreamData = (await upstream.json()) as Record<string, unknown>
  } catch {}

  if (upstream.status === 202 || upstream.ok) {
    return json(
      {
        ok: true,
        status: 'accepted',
        message: '邮戳已寄出，系统将自动核验贵站友链并在通过后上线。'
      },
      202
    )
  }

  if (upstream.status === 409) {
    const errCode = String(upstreamData.error || upstreamData.status || '')
    if (errCode === 'duplicate_published') {
      return json(
        { ok: false, status: 'duplicate', message: '贵站已经在友链列表里啦，无需重复申请。' },
        409
      )
    }
    if (errCode === 'retry_cooldown') {
      return json(
        { ok: false, status: 'cooldown', message: '贵站刚刚提交过，请等 2 分钟后再重试。' },
        429
      )
    }
    return json(
      { ok: false, status: 'duplicate', message: '贵站的申请正在自动核验中，请稍候片刻。' },
      409
    )
  }

  if (upstream.status === 400) {
    return json(
      { ok: false, status: 'invalid', message: '提交的信息未通过安全校验，请检查网址与头像地址。' },
      400
    )
  }

  return json(
    { ok: false, status: 'upstream_error', message: '友链受理服务暂时异常，请稍后再试。' },
    502
  )
}
