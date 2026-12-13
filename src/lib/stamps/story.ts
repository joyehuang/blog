/** The words under a share card: how this friend and Joye met, and what they have in common. */
import { findWord } from './library'
import type { Friend, Post } from './types'

const DAY = 86_400_000
const days = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / DAY)

/** A gap between Chinese and latin text, none between two Chinese characters. */
const join = (a: string, b: string) => (/[!-~]$/.test(a) || /^[!-~]/.test(b) ? `${a} ${b}` : a + b)
/** The title without its subtitle. */
export const short = (title: string) => {
  const head = title.split(/：|，|——|(?<=？)/)[0].trim()
  return head.length >= 6 ? head : title
}

/** What Joye was writing when they came: whichever post is nearest to that day. */
export function meeting(f: Friend, writing: Post[]): string {
  const before = writing.filter((p) => p.date <= f.since).at(-1)
  const after = writing.find((p) => p.date > f.since)
  const came = join(f.name, '来了')
  const since = before ? days(before.date, f.since) : Infinity
  const until = after ? days(f.since, after.date) : Infinity
  if (after && until < since)
    return `${join(f.name, '来后')}${until === 1 ? '第二天' : ` ${until} 天`}，我发出了《${short(after.title)}》。`
  if (!before) return ''
  if (since === 0) return `我发出《${short(before.title)}》的那天，${came}。`
  if (since === 1) return `我发出《${short(before.title)}》的第二天，${came}。`
  return since <= 45
    ? `我发出《${short(before.title)}》${since} 天后，${came}。`
    : `${join(f.name, '来之前')}，我写了《${short(before.title)}》。`
}

/** Joye's own subjects, in the words people use for them. */
const SUBJECTS = 'ai agent agents llm harness 智能体 大模型 前端 全栈 frontend fullstack'.split(' ')
/** A subject the friend names in their intro that Joye writes about too. */
export const shared = (f: Friend): string => {
  const hit = findWord(f.intro, SUBJECTS)
  return hit ? `ta 简介里的「${hit.word}」，也是我一直在写的。` : ''
}

/** Joye's own note, or else what the dates and the intro tell about the two of them. */
export function together(f: Friend, writing: Post[]): string {
  // the publisher's "applied through the links page" is bookkeeping, not something to quote
  if (f.note && !/^通过友链申请/.test(f.note)) return f.note
  return meeting(f, writing) + shared(f)
}

/** `today` is a local ISO date. */
export const neighbours = (f: Friend, today: string): string => {
  const n = days(f.since, today)
  return n > 0 ? `做了 ${n} 天邻居` : '今天刚成为邻居'
}
