import { describe, expect, test } from 'bun:test'

import { makeExcerpt, markdownToBlocks, splitByTerms, tokenize } from './text'

const hits = (text: string, query: string) =>
  splitByTerms(text, tokenize(query))
    .filter((segment) => segment.hit)
    .map((segment) => segment.text)

describe('splitByTerms', () => {
  test('keeps original casing and loses no text', () => {
    const text = 'OpenHarness：一个 Agent Harness'
    expect(hits(text, 'harness agent')).toEqual(['Harness', 'Agent', 'Harness'])
    expect(
      splitByTerms(text, ['agent'])
        .map((segment) => segment.text)
        .join('')
    ).toBe(text)
  })

  test('short latin terms only match at word starts', () => {
    expect(hits('email 里的 AI，storage 里的 RAG', 'ai')).toEqual(['AI'])
    expect(hits('email 里的 AI，storage 里的 RAG', 'rag')).toEqual(['RAG'])
    expect(hits('做AI产品', 'ai')).toEqual(['AI'])
  })

  test('treats regex characters literally', () => {
    expect(hits('C++ (v2.0) vs v210', 'c++ v2.0')).toEqual(['C++', 'v2.0'])
  })
})

describe('markdownToBlocks', () => {
  test('drops table pipes and rules but keeps cells', () => {
    expect(
      markdownToBlocks('| 奖项 | 作品 |\n| --- | :-: |\n| 第一名 | [Shiori](https://x.y) |')
    ).toEqual(['奖项 · 作品', '第一名 · Shiori'])
  })

  test('keeps hyphens, dates, identifiers and inline code intact', () => {
    expect(
      markdownToBlocks(
        '- 2026-09-02 跑 `/migrate-agent-settings`，`Map<K>` 与 session_search **很稳**'
      )
    ).toEqual(['2026-09-02 跑 /migrate-agent-settings，Map<K> 与 session_search 很稳'])
  })

  test('turns inline pipe separators into middots', () => {
    expect(markdownToBlocks('> 面试官：Joye | 候选人：H 同学')).toEqual([
      '面试官：Joye · 候选人：H 同学'
    ])
  })

  test('removes mdx plumbing, not the prose inside components', () => {
    const source = [
      "import Foo from './Foo.astro'",
      '',
      '<Foo',
      '  items={[{ a: 1 }]}',
      "  onClick={() => go('x')}",
      '/>',
      '',
      '<Callout title="a > b">里面的正文</Callout>',
      '',
      '<style>.a { color: red }</style>',
      '```ts',
      'const hidden = 1',
      '```',
      '> 引用一句',
      '',
      '---'
    ].join('\n')
    expect(markdownToBlocks(source)).toEqual(['里面的正文', '引用一句'])
  })
})

describe('makeExcerpt', () => {
  test('prefers prose over a heading and starts at a sentence', () => {
    const lead =
      '前面是一段和关键词没有关系的铺垫，写得比较长，只是为了把命中位置往后推，一直推到窗口之外才算数，还差一点点。'
    const excerpt = makeExcerpt(
      ['Agent 是什么', `${lead}这里开始讲 Agent 的定义。${'后文'.repeat(80)}`],
      ['agent']
    )
    expect(excerpt.startsWith('这里开始讲 Agent 的定义。')).toBe(true)
    expect(excerpt.endsWith('…')).toBe(true)
  })

  test('never splits a latin word and always contains the hit', () => {
    const words = 'permission isolation boundary '.repeat(20)
    const excerpt = makeExcerpt([`${words}sandbox ${words}`], ['sandbox'])
    expect(excerpt).toContain('sandbox')
    const allowed = new Set(['permission', 'isolation', 'boundary', 'sandbox'])
    expect(
      excerpt
        .replaceAll('…', '')
        .split(' ')
        .every((word) => allowed.has(word))
    ).toBe(true)
  })
})
