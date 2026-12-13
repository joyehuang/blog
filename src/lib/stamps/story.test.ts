import { describe, expect, test } from 'bun:test'

import { meeting, neighbours, shared, short, together } from './story'
import type { Friend } from './types'

const posts = [
  { date: '2026-06-15', title: '从实习面试到 Agent 开发：名词换得比模型还快', href: '' },
  { date: '2026-10-11', title: 'Personal Agent 拆解：模型越强，产品越要做减法', href: '' }
]
const friend = (since: string, rest: Partial<Friend> = {}) =>
  ({ name: '阿树', intro: '', note: '', since, ...rest }) as Friend

describe('meeting', () => {
  test('counts from whichever post is nearest', () => {
    expect(meeting(friend('2026-10-11'), posts)).toBe(
      '我发出《Personal Agent 拆解》的那天，阿树来了。'
    )
    expect(meeting(friend('2026-10-12'), posts)).toContain('的第二天，阿树来了')
    expect(meeting(friend('2026-10-27', { name: 'clerimia' }), posts)).toBe(
      '我发出《Personal Agent 拆解》16 天后，clerimia 来了。'
    )
    expect(meeting(friend('2026-10-06'), posts)).toBe(
      '阿树来后 5 天，我发出了《Personal Agent 拆解》。'
    )
  })
  test('does not count the days of a long silence', () => {
    expect(meeting(friend('2027-01-01'), posts)).toBe('阿树来之前，我写了《Personal Agent 拆解》。')
  })
  test('has nothing to say without posts', () => {
    expect(meeting(friend('2026-10-27'), [])).toBe('')
  })
})

describe('together', () => {
  test('quotes a subject both write about, as the friend wrote it', () => {
    expect(shared(friend('2026-10-27', { intro: 'All in AI Agent' }))).toContain('「AI」')
    expect(shared(friend('2026-10-27', { intro: 'I paint and maintain gardens' }))).toBe('')
  })
  test("Joye's own note wins, the publisher's does not", () => {
    expect(together(friend('2026-10-27', { note: '我们都在写 Agent。' }), posts)).toBe(
      '我们都在写 Agent。'
    )
    for (const note of ['通过友链申请添加。', '通过邮戳卡片自动验链添加。'])
      expect(together(friend('2026-10-27', { note }), posts)).toContain('16 天后')
  })
})

test('short keeps the main title', () => {
  expect(short('面试不是考试，是双向选择——我面了 100+ 家')).toBe('面试不是考试')
  expect(short('短，但不拆')).toBe('短，但不拆')
})

test('neighbours', () => {
  expect(neighbours(friend('2026-10-27'), '2026-12-14')).toBe('做了 48 天邻居')
  expect(neighbours(friend('2026-12-14'), '2026-12-14')).toBe('今天刚成为邻居')
})
