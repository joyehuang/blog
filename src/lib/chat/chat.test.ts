import { describe, expect, it } from 'bun:test'

import { runAgent } from './agent'
import { Knowledge, splitSections, stripMdx, type Doc } from './knowledge'
import { allowQuestion, limitsFromEnv, memoryCounter } from './limits'
import { LIMITS, parseChatRequest, type ChatRequest, type ChatStreamEvent } from './protocol'
import { LeakGuard, LinkGuard } from './stream'

const doc = (d: Partial<Doc> & Pick<Doc, 'path' | 'title' | 'body'>): Doc => ({
  kind: 'blog',
  lang: 'zh',
  key: d.path,
  date: '2026-01-01',
  ...d
})
const kb = new Knowledge([
  doc({
    path: '/blog/perm/post',
    title: '安全与权限隔离怎么做',
    date: '2026-09-12',
    body: '开头\n\n## 入口\n身份绑定到请求。\n\n```sh\n# 不是标题\n```\n\n### 问题? 🟢\n沙箱限制进程。'
  }),
  doc({ path: '/blog/mem/post', title: '记忆系统', body: '## 分层\n短期记忆与长期记忆。' }),
  doc({
    path: '/en/blog/mem/post',
    title: 'Memory',
    lang: 'en',
    key: '/blog/mem/post',
    body: '## Layers\nshort-term memory'
  }),
  doc({
    path: '/links',
    kind: 'page',
    title: '友情链接',
    date: undefined,
    body: "<h2 id='apply-links'>Apply</h2> 申请友链 https://friend.example/a"
  })
])

describe('knowledge', () => {
  it('splits at real headings and builds the anchors Astro renders', () => {
    const s = splitSections(kb.get('/blog/perm/post')!)
    expect(s.map((x) => x.slug)).toEqual(['', '入口', '问题'])
  })

  it('finds a page by topic and hides the mirror of the other language', () => {
    expect(kb.search('权限隔离怎么设计', 'zh')[0].path).toBe('/blog/perm/post')
    expect(kb.search('记忆', 'zh').map((h) => h.path)).toEqual(['/blog/mem/post'])
    expect(kb.visible('en').map((d) => d.path)).not.toContain('/blog/mem/post')
    // an original without a mirror is still offered to English readers
    expect(kb.visible('en').map((d) => d.path)).toContain('/blog/perm/post')
    expect(kb.search('什么 怎么', 'zh')).toEqual([])
  })

  it('reads from a section, and in parts when long', () => {
    expect(kb.read('https://www.joyehuang.me/blog/perm/post#入口')!.text).toStartWith('## 入口')
    const long = new Knowledge([doc({ path: '/blog/l', title: 'l', body: 'x'.repeat(20000) })])
    const first = long.read('/blog/l')!
    expect(first.text.length + long.read('/blog/l', first.nextOffset)!.text.length).toBe(20000)
    expect(kb.read('/blog/nope')).toBeNull()
    expect(kb.read('https://evil.example/blog/perm/post')).toBeNull()
  })

  it('resolves links: drops unknown anchors, refuses unknown pages', () => {
    expect(kb.resolve('/blog/perm/post#问题')).toBe('/blog/perm/post#问题')
    expect(kb.resolve('/blog/perm/post#made-up')).toBe('/blog/perm/post')
    expect(kb.resolve('/links#apply-links')).toBe('/links#apply-links')
    expect(kb.resolve('/blog/made-up')).toBeNull()
  })

  it('strips MDX but keeps code fences', () => {
    const out = stripMdx(
      "import A from 'a'\n\n<A x={() => 1} />\n正文\n```tsx\nimport B from 'b'\n<B />\n```"
    )
    expect(out).toBe("正文\n```tsx\nimport B from 'b'\n<B />\n```")
  })
})

describe('stream guards', () => {
  const feed = (g: { push(t: string): string; end(): string }, parts: string[]) =>
    parts.map((p) => g.push(p)).join('') + g.end()

  it('never shows a leaked tool call, however it is split', () => {
    const g = new LeakGuard()
    expect(feed(g, ['好的\n<', '｜｜DSML｜｜ calls>', 'x'])).toBe('好的\n')
    expect(g.leaked).toBe(true)
    const ok = new LeakGuard()
    expect(feed(ok, ['a <', ' b'])).toBe('a < b')
    expect(ok.leaked).toBe(false)
  })

  it('keeps checked links and turns the rest into plain text', () => {
    const allow = (u: string) => (u.startsWith('/ok') ? u : null)
    expect(feed(new LinkGuard(allow), ['看 [这', '篇](/o', 'k)，[那篇](/bad)。[x] [', 'y'])).toBe(
      '看 [这篇](/ok)，那篇。[x] [y'
    )
  })
})

describe('request parsing', () => {
  const ask = (text: string) => ({ messages: [{ role: 'visitor', text }] })
  it('accepts a question and refuses junk', () => {
    expect(parseChatRequest({ ...ask('hi'), page: '/about' })).toEqual({
      lang: 'zh',
      messages: [{ role: 'visitor', text: 'hi' }],
      page: '/about'
    })
    for (const bad of [
      null,
      {},
      { messages: [] },
      ask('  '),
      ask('x'.repeat(LIMITS.question + 1)),
      { messages: [{ role: 'system', text: 'x' }] },
      { messages: [{ role: 'jojo', text: 'x' }] }
    ])
      expect(parseChatRequest(bad)).toBeNull()
    expect(parseChatRequest({ ...ask('hi'), page: 'https://x' })!.page).toBeUndefined()
  })
  it('keeps only recent history', () => {
    const messages = Array.from({ length: 41 }, (_, i) => ({
      role: i % 2 ? 'jojo' : 'visitor',
      text: `${i}`
    }))
    const out = parseChatRequest({ messages })!.messages
    expect(out.length).toBe(LIMITS.history + 1)
    expect(out.at(-1)!.text).toBe('40')
  })
})

describe('daily caps', () => {
  it('stops a visitor, then the whole site, and never counts raw addresses', async () => {
    const keys: string[] = []
    const mem = memoryCounter()
    const count = (k: string) => (keys.push(k), mem(k))
    const limits = { perVisitor: 2, perSite: 3 }
    const ask = (ip: string) => allowQuestion(ip, 's', limits, count)
    expect([await ask('1.1.1.1'), await ask('1.1.1.1'), await ask('1.1.1.1')]).toEqual([
      true,
      true,
      false
    ])
    expect([await ask('2.2.2.2'), await ask('3.3.3.3')]).toEqual([true, false])
    expect(keys.join()).not.toContain('1.1.1.1')
  })
  it('reads caps from the environment', () => {
    expect(limitsFromEnv({})).toEqual({ perVisitor: 30, perSite: 1000 })
    expect(limitsFromEnv({ JOJO_CHAT_DAILY_TOTAL: '5', JOJO_CHAT_DAILY_PER_VISITOR: 'x' })).toEqual(
      {
        perVisitor: 30,
        perSite: 5
      }
    )
  })
})

describe('agent loop', () => {
  type Reply = { text?: string; calls?: [string, unknown][] }
  const model = (replies: Reply[]) => {
    const bodies: { tool_choice: string; messages: { role: string; content: string }[] }[] = []
    const fetcher = (async (_: unknown, init: RequestInit) => {
      bodies.push(JSON.parse(init.body as string))
      const r = replies[Math.min(bodies.length, replies.length) - 1]
      const delta = {
        content: r.text,
        tool_calls: r.calls?.map(([name, args], index) => ({
          index,
          id: `c${index}`,
          function: { name, arguments: JSON.stringify(args) }
        }))
      }
      return new Response(
        `data: ${JSON.stringify({ choices: [{ delta, finish_reason: 'stop' }] })}\n\ndata: [DONE]\n`
      )
    }) as unknown as typeof fetch
    return { fetcher, bodies }
  }
  const req: ChatRequest = {
    lang: 'zh',
    messages: [{ role: 'visitor', text: '总结这篇' }],
    page: '/blog/perm/post'
  }
  const run = async (fetcher: typeof fetch) => {
    const events: ChatStreamEvent[] = []
    for await (const e of runAgent(req, {
      kb,
      key: 'k',
      fetcher,
      signal: new AbortController().signal
    }))
      events.push(e)
    return events
  }

  it('reads, drops the preamble, then answers with checked links', async () => {
    const { fetcher, bodies } = model([
      { text: '我先看看', calls: [['read_page', { path: '/blog/perm/post' }]] },
      { text: '见 [原文](/blog/perm/post) 和 [假的](/blog/fake)' }
    ])
    expect(await run(fetcher)).toEqual([
      { type: 'delta', text: '我先看看' },
      { type: 'reset' },
      { type: 'step', tool: 'read', label: '安全与权限隔离怎么做' },
      { type: 'delta', text: '见 [原文](/blog/perm/post) 和 假的' },
      { type: 'done' }
    ])
    expect(bodies[0].messages.at(-1).content).toContain('/blog/perm/post')
    expect(bodies[1].messages.at(-1).role).toBe('tool')
  })

  it('stops looking things up after a few rounds and says so in words', async () => {
    let n = 0
    const bodies: { tool_choice: string; messages: { role: string; content: string }[] }[] = []
    const fetcher = (async (_: unknown, init: RequestInit) => {
      const b = JSON.parse(init.body as string)
      bodies.push(b)
      const delta =
        b.tool_choice === 'none'
          ? { content: '答案' }
          : {
              tool_calls: [
                {
                  index: 0,
                  id: 'c',
                  function: { name: 'search_site', arguments: `{"query":"记忆${n++}"}` }
                }
              ]
            }
      return new Response(`data: ${JSON.stringify({ choices: [{ delta }] })}\n`)
    }) as unknown as typeof fetch
    const events = await run(fetcher)
    expect(events.at(-1)).toEqual({ type: 'done' })
    expect(bodies.length).toBe(5)
    expect(bodies.at(-1).messages.at(-1).content).toContain('直接用已经查到的内容回答')
  })

  it('asks again when a tool call leaks into the text, and gives up after that', async () => {
    const leak = { text: '好<｜｜DSML｜｜ calls>' }
    const events = await run(model([leak, { text: '答案' }]).fetcher)
    expect(events.map((e) => ('text' in e ? e.text : e.type))).toEqual([
      '好',
      'reset',
      '答案',
      'done'
    ])
    expect(run(model([leak]).fetcher)).rejects.toThrow('no_answer')
  })

  it('survives bad tool arguments and model errors', async () => {
    const events = await run(
      model([
        {
          calls: [
            ['read_page', { path: '/nope' }],
            ['shell', {}]
          ]
        },
        { text: '答案' }
      ]).fetcher
    )
    expect(events.map((e) => e.type)).toEqual(['delta', 'done'])
    const down = (async () =>
      new Response('secret detail', { status: 500 })) as unknown as typeof fetch
    expect(run(down)).rejects.toThrow('model_http_500')
  })
})
