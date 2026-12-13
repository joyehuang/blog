import { describe, expect, test } from 'bun:test'
import { createHmac } from 'node:crypto'

import {
  canonicalUrlKey,
  normalizePublicUrl,
  signWebhookPayload,
  SlidingWindowLimiter,
  validateFriendLinkSubmission
} from './submit'

describe('friend-link submission helper', () => {
  test('normalizes valid URLs and rejects unsafe/SSRF URLs', () => {
    expect(normalizePublicUrl('ashu.blog')).toBe('https://ashu.blog/')
    expect(normalizePublicUrl('https://Example.COM/path#frag')).toBe('https://example.com/path')

    const unsafe = [
      'http://127.0.0.1/',
      'http://169.254.169.254/latest/meta-data/',
      'http://[::1]/',
      'http://2130706433/',
      'http://localhost/links',
      'https://admin.internal/',
      'https://host.local/',
      'https://example.com:8080/',
      'https://user:pass@example.com/',
      'javascript:alert(1)',
      'file:///etc/passwd'
    ]
    for (const bad of unsafe) {
      expect(normalizePublicUrl(bad)).toBeNull()
    }
  })

  test('validates payload fields and accepts both desc and intro', () => {
    const res = validateFriendLinkSubmission({
      name: '  阿树的博客  ',
      desc: '慢慢写，也算数',
      link: 'ashu.blog',
      avatar: 'https://ashu.blog/avatar.png'
    })
    expect(res.ok).toBe(true)
    if (res.ok) {
      expect(res.data).toEqual({
        name: '阿树的博客',
        intro: '慢慢写，也算数',
        link: 'https://ashu.blog/',
        avatar: 'https://ashu.blog/avatar.png'
      })
    }

    const badLink = validateFriendLinkSubmission({
      name: 'Bad',
      desc: 'SSRF',
      link: 'http://127.0.0.1/links',
      avatar: 'https://example.com/a.png'
    })
    expect(badLink.ok).toBe(false)

    const emptyName = validateFriendLinkSubmission({
      name: '   ',
      desc: 'hi',
      link: 'https://example.com/',
      avatar: 'https://example.com/a.png'
    })
    expect(emptyName.ok).toBe(false)
  })

  test('signs webhook payload matching VPS HMAC-SHA256 contract', () => {
    const secret = 'a'.repeat(64)
    const raw = JSON.stringify({ name: 'Test', link: 'https://example.com/' })
    const signed = signWebhookPayload(secret, raw, '1797165000000', '0123456789abcdef0123456789abcdef')
    const expected = createHmac('sha256', secret)
      .update(`1797165000000.0123456789abcdef0123456789abcdef.${raw}`)
      .digest('hex')
    expect(signed.signature).toBe(`sha256=${expected}`)
    expect(canonicalUrlKey('https://www.Example.com/blog/')).toBe('example.com/blog')
  })

  test('enforces sliding window rate limit', () => {
    const limiter = new SlidingWindowLimiter(2, 60_000)
    expect(limiter.allow('1.2.3.4', 1000)).toBe(true)
    expect(limiter.allow('1.2.3.4', 2000)).toBe(true)
    expect(limiter.allow('1.2.3.4', 3000)).toBe(false)
    expect(limiter.allow('1.2.3.4', 62_000)).toBe(true)
  })
})
