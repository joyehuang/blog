import { describe, expect, it } from 'bun:test'

import { chatAvailable, createSiteChat } from './site'

const memory = () => {
  const m = new Map<string, string>()
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k)
  } as unknown as Storage
}
const stream = (...events: unknown[]) =>
  new Response(events.map((e) => JSON.stringify(e) + '\n').join(''))
const ctx = { lang: 'zh' as const, page: '/' }

describe('site chat adapter', () => {
  it('is available only when the server says so', async () => {
    const say = (r: () => Response) => chatAvailable((async () => r()) as unknown as typeof fetch)
    expect(await say(() => Response.json({ available: true }))).toBe(true)
    expect(await say(() => Response.json({ available: false }))).toBe(false)
    expect(await say(() => new Response('', { status: 500 }))).toBe(false)
  })

  it('builds the answer, forgets the preamble and survives navigation', async () => {
    const storage = memory()
    const bodies: { messages: unknown }[] = []
    const chat = createSiteChat({
      storage,
      fetcher: async (_, init) => {
        bodies.push(JSON.parse(init!.body as string))
        return stream(
          { type: 'delta', text: '我查查' },
          { type: 'reset' },
          { type: 'step', tool: 'read', label: '关于' },
          { type: 'delta', text: '答' },
          { type: 'delta', text: '案' },
          { type: 'done' }
        )
      }
    })
    const phases: string[] = []
    chat.subscribe((s) => phases.at(-1) !== s.phase && phases.push(s.phase))
    await chat.send!('问题', ctx)
    expect(chat.getState().messages.at(-1)).toEqual({
      role: 'jojo',
      text: '答案',
      steps: [{ tool: 'read', label: '关于' }]
    })
    expect(phases).toEqual(['idle', 'working', 'success'])
    chat.dispose()

    const next = createSiteChat({ storage, fetcher: async () => stream({ type: 'done' }) })
    expect(next.getState().messages.map((m) => m.text)).toEqual(['问题', '答案'])
    next.clear!()
    expect(createSiteChat({ storage }).getState().messages).toEqual([])
    expect(bodies[0].messages).toEqual([{ role: 'visitor', text: '问题' }])
  })

  it('reports failures and does not repeat the question on retry', async () => {
    const replies = [
      () => new Response('', { status: 429 }),
      () => stream({ type: 'delta', text: '半' }),
      () => stream({ type: 'delta', text: '好' }, { type: 'done' })
    ]
    const chat = createSiteChat({ storage: memory(), fetcher: async () => replies.shift()!() })
    await chat.send!('问', ctx)
    expect(chat.getState()).toMatchObject({ phase: 'error', notice: 'rate_limited' })
    await chat.send!('问', ctx)
    expect(chat.getState()).toMatchObject({ phase: 'error', notice: 'failed' })
    expect(chat.getState().messages.at(-1)).toMatchObject({ text: '半', partial: true })
    await chat.send!('问', ctx)
    expect(chat.getState().messages.map((m) => m.text)).toEqual(['问', '好'])
    chat.dispose()
  })
})
