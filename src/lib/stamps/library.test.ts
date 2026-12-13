import { describe, expect, test } from 'bun:test'

import links from '../../../public/links.json'
import { crest, findPicture, LIBRARY, ownWord } from './library'
import { lookFor, motif, pinned } from './marks'
import type { Friend } from './types'

const none = new Set<string>()
const who = (name = '', intro = '', host = 'ashu.blog') => ({ name, intro, host })
const pick = (...args: Parameters<typeof who>) => findPicture(who(...args), none)

describe('findPicture', () => {
  test('a name says more than an intro', () => {
    expect(pick('阿树的博客', '喜欢摄影')).toEqual({ motif: 'tree', word: '树', from: '名字' })
  })
  test('something personal goes before a line of work', () => {
    expect(pick('Tutu', '用 AI 和摄影，让世界更温暖')?.motif).toBe('camera')
    expect(pick('Mei', 'I love my cat')?.motif).toBe('cat')
    expect(pick('Evan', 'AI builder')).toEqual({ motif: 'robot', word: 'AI', from: '简介' })
  })
  test('keeps the words as they were written', () => {
    expect(pick('Wu', 'Record of Open Source')?.word).toBe('Open Source')
  })
  test('does not find words inside other words', () => {
    expect(pick('Research', 'education, start, steam')?.motif).not.toBe('cat')
    expect(pick('', '来自上海，花时间写作')?.motif).toBe('nib')
  })
  test('reads the address but not its ending', () => {
    expect(pick('', '', 'night-cat.dev')?.from).toBe('网址')
    expect(pick('', '', 'ashu.space')).toBeNull()
  })
  test('nobody gets a picture that is already worn', () => {
    expect(findPicture(who('', 'AI'), new Set(['robot']))?.motif).toBe('brain')
    expect(findPicture(who('', 'AI'), new Set(['robot', 'brain']))).toBeNull()
  })
})

describe('crest', () => {
  test('finds the part of an address that is its owner', () => {
    expect(ownWord('ashu.blog')).toBe('ashu')
    expect(ownWord('blog.ashu.com.cn')).toBe('ashu')
    expect(ownWord('ashu.github.io/cv')).toBe('ashu')
    expect(ownWord('blog.com')).toBe('blog')
  })
  test('one petal per letter, within reason', () => {
    // the first petal, the ones after it, and perhaps as many marks in between
    const turns = (host: string) => crest(host).split('rotate(').length - 1
    expect(turns('ashu.blog') % 4).toBe(0)
    expect(turns('joyehuang.me')).toBe(9)
    expect(turns('averyveryverylongname.me')).toBe(12)
    expect(turns('x.com') % 3).toBe(0)
  })
  test('always grows the same way, and differently for someone else', () => {
    expect(crest('ashu.blog')).toBe(crest('ashu.blog'))
    expect(crest('ashu.blog')).not.toBe(crest('your.site'))
  })
})

describe('friends on the wall', () => {
  const rows = links.friends[0].link_list.map((f) => ({
    ...who(f.name, f.intro, f.link.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''))
  }))
  const taken = new Set(rows.map((r) => pinned(r.host)))

  test('a hand-picked postmark stays', () => {
    for (const row of rows.filter((r) => pinned(r.host)))
      expect(lookFor(row, taken).motif).toBe(pinned(row.host))
  })
  test('a newcomer never falls back to a bare initial', () => {
    for (const intro of ['', '喜欢猫']) {
      const look = lookFor(who('阿某', intro, 'amou.me'), taken)
      const art = motif({ ...look, name: '阿某', host: 'amou.me' } as Friend)
      expect(art).not.toContain('<text')
      expect(art).toContain('<path')
      expect(look.why).not.toBe('')
    }
  })
  test('library names do not clash with hand-drawn ones', () => {
    for (const key of taken) expect(key && key in LIBRARY).toBeFalsy()
  })
})
