/**
 * Pictures for friends nobody has drawn for yet. Friend links go live on their own,
 * so a newcomer's postmark is chosen here: a picture of something in their name,
 * address or intro, or else a crest grown from the letters of their address.
 */
import { n1, PAPER, rng } from './draw'

interface Entry {
  /** About 48 units wide, centred on the origin; same pen as MOTIFS in marks.ts */
  art: string
  /** What it stands for. A single Chinese character only counts inside a name. */
  words: string
  /** A line of work or a habit many friends share; anything more personal goes first */
  common?: true
}

const around = (n: number, body: string, from = 0) =>
  Array.from(
    { length: n },
    (_, i) => `<g transform="rotate(${n1(from + (i * 360) / n)})">${body}</g>`
  ).join('')
const dot = (y: number, r: number) => `<circle class="f" cy="${y}" r="${r}"/>`
const dotsAt = (r: number, ...at: [number, number][]) =>
  `<g class="f">${at.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`

/** When two pictures share a word, the earlier one goes first, the next friend gets the other. */
export const LIBRARY: Record<string, Entry> = {
  cat: {
    words: '猫 喵 cat kitty kitten meow neko',
    art: `<path d="M-16-19-7-13H7L16-19V4C16 13 9 18 0 18S-16 13-16 4Z"/>${dotsAt(2.2, [-6.5, 1], [6.5, 1])}<path class="f" d="M-2 7H2L0 9Z"/><path d="M-23 5-15 7M-22 13-14 11M23 5 15 7M22 13 14 11"/>`
  },
  dog: {
    words: '狗 犬 汪 狗狗 dog puppy corgi husky',
    art: `<path d="M-11-15H11C14-12 14-4 14 4 14 14 8 19 0 19S-14 14-14 4C-14-4-14-12-11-15ZM-11-15C-20-17-24-6-21 5-17 5-14 1-14-4M11-15C20-17 24-6 21 5 17 5 14 1 14-4M0 9V13M-5 13C-3 15.500 0 15 0 13 0 15 3 15.500 5 13"/>${dotsAt(2.1, [-6, -2], [6, -2])}<ellipse class="f" cy="6.500" rx="3.400" ry="2.400"/>`
  },
  rabbit: {
    words: '兔 rabbit bunny',
    art: `<path d="M-9-4C-15-13-14-23-10-23S-3-14-3-6M9-4C15-13 14-23 10-23S3-14 3-6"/><circle cy="7" r="14" fill="${PAPER}"/>${dotsAt(2, [-5.5, 5], [5.5, 5])}<path class="f" d="M-2 10H2L0 12Z"/>`
  },
  bird: {
    words: '鸟 雀 燕 莺 鹤 鹰 鸽 bird sparrow swallow',
    art: `<path d="M-21 11-9 0C-8-11 1-17 8-15 13-14 15-11 15-8L22-5 15-3C15 7 7 13-2 13-9 13-13 10-14 6M-4-1C-3 6 5 7 9 1M-22 21H22M-1 13V21M5 12V21"/>${dotsAt(2, [9, -9])}`
  },
  whale: {
    words: '鲸 海 鲸鱼 大海 海洋 whale ocean sea',
    art: `<path d="M-21 4C-21-6-13-10-4-10 5-10 8-2 13-2 17-2 18-6 17-10M17-10C13-10 11-13 11-17 15-17 17-14 17-10 18-14 20-17 24-16 24-12 21-10 17-10M18-6C20 8 10 18-3 18-13 18-21 14-21 4M-19 9H-9M-6-14V-18C-6-21-10-21-11-19M-6-18C-6-21-2-21-1-19"/>${dotsAt(1.9, [-12, 2])}`
  },
  mountain: {
    words: '山 峰 岭 岳 爬山 登山 徒步 mountain hill hiking climbing summit',
    art: '<path d="M-23 18-6-13 3 4 9-5 23 18ZM-12-2-8 2-5-1-1 3 1 0"/><circle cx="13" cy="-15" r="5"/>'
  },
  planet: {
    words: '宇宙 星球 银河 太空 天文 星际 planet space universe galaxy cosmos orbit',
    art: `<g transform="rotate(-22)"><ellipse rx="23" ry="7.500"/><circle r="12.500" fill="${PAPER}"/><path d="M-23 0A23 7.500 0 0 0 23 0"/></g>${dotsAt(1.8, [-15, -16], [17, 15])}`
  },
  star: {
    words: '星 星星 星空 辰 star stars stellar',
    art: '<path d="M7-17 11.500-6.500 22-5.500 14 1.500 16.500 12 7 6.500-2.500 12 0 1.500-8-5.500 2.500-6.500ZM-22-16-11-12M-23-4-14-3M-21 12-10 8M-8 20 0 16"/>'
  },
  crescent: {
    words: '月 夜 晚安 失眠 深夜 moon night midnight luna',
    art: '<path d="M3-20A20 20 0 1 0 19 9 17 17 0 0 1 3-20Z"/><path class="f" d="M14-16c.9 5.500 2 6.600 7.500 7.500-5.500.9-6.600 2-7.500 7.500-.9-5.500-2-6.600-7.500-7.500 5.500-.9 6.600-2 7.500-7.500Z"/>'
  },
  snow: {
    words: '雪 冰 冬 霜 下雪 snow winter ice frost',
    art: around(6, '<path d="M0 0V-22M-6-20 0-14 6-20"/>')
  },
  umbrella: {
    words: '雨 伞 下雨 雨天 rain rainy umbrella',
    art: '<path d="M-21 1A21 19 0 0 1 21 1C18-3 13-3 10.500 1 8-3 3-3 0 1-3-3-8-3-10.500 1-13-3-18-3-21 1ZM0 1V16A4.500 4.500 0 0 1-9 16M0-18V-22"/>'
  },
  flame: {
    words: '火 炎 焰 燃 烟火 fire flame blaze burn',
    art: '<path d="M2-22C3-12 15-7 15 6A15 15 0 0 1-15 6C-15-1-11-5-9-11-6-9-5-6-4-3 1-8 3-14 2-22ZM0 21C-5 18-7 14-5 10-4 7 0 5 0 1 4 4 7 8 6 13 5 17 3 19 0 21Z"/>'
  },
  tulip: {
    words: '花 樱 梅 兰 荷 莲 桃 玫瑰 花园 春天 flower blossom bloom garden rose sakura',
    art: '<path d="M-12-20-5-13 0-21 5-13 12-20C15-7 9 2 0 2S-15-7-12-20ZM0 2V22M0 21C-2 11-9 7-18 7-16 16-9 21 0 21M0 21C2 11 9 7 18 7 16 16 9 21 0 21"/>'
  },
  tree: {
    words: '树 林 木 森 森林 种树 tree forest woods grove',
    art: '<path d="M-10 8A9.500 9.500 0 0 1-17-7 9 9 0 0 1-9-17 11 11 0 0 1 10-17 9 9 0 0 1 17-7 9.500 9.500 0 0 1 10 8ZM0 22V-6M0 6-7-1M0 1 6-5M-14 22H14"/>'
  },
  boat: {
    words: '舟 船 帆 航 航海 远航 boat sail sailing voyage harbor',
    art: '<path d="M-21 10H21L14 20H-14ZM-2 5V-22C-7-11-12-2-17 5ZM4 5V-15C9-9 13-2 16 5Z"/>'
  },
  wave: {
    words: '浪 海 波 冲浪 海边 wave surf beach tide',
    art: '<path d="M-22 18C-20-2-9-17 6-17 15-17 20-11 20-4 17-9 12-10 9-8 4-5 5 3 10 8 14 12 18 13 22 13M-22 18H22M-11 18C-10 8-6 1 0-4"/>'
  },
  camera: {
    words: '摄影 拍照 相机 照片 胶片 camera photo photography photographer film',
    art: `<path d="M-21-10H-11L-7-17H7L11-10H21V16H-21Z"/><circle cy="3" r="8.500"/>${dotsAt(2.8, [0, 3])}${dotsAt(1.7, [15.5, -4.5])}`
  },
  note: {
    words: '歌 琴 曲 音乐 吉他 钢琴 唱歌 乐队 music song guitar piano melody',
    art: `<path d="M-8 14V-15L15-20V9M-8-7 15-12"/>${dotsAt(5.4, [-13, 14.5], [10, 9.5])}`
  },
  gamepad: {
    words: '游戏 玩家 主机 game games gaming gamer player',
    art: `<path d="M-12-12H12C20-12 24 2 23 10 22 17 15 17 11 11L8 7H-8L-11 11C-15 17-22 17-23 10-24 2-20-12-12-12ZM-11-7V2M-15.500-2.500H-6.500"/>${dotsAt(2.3, [8.5, -5], [14, 0])}`
  },
  clapper: {
    words: '电影 影视 动漫 番剧 视频 剪辑 movie cinema anime video',
    art: '<path d="M-21-6H21V19H-21ZM-21-6V-16H21V-6M-11-16-15-6M0-16-4-6M11-16 7-6"/><path class="f" d="M-5 0 7 6.500-5 13Z"/>'
  },
  palette: {
    words: '画 绘画 画画 设计 设计师 艺术 插画 design designer art artist drawing painting',
    art: `<path d="M0-19C-12-19-22-11-22 0S-13 19-2 19C5 19 4 14 2 11 0 7 3 4 8 4H14C20 4 22 1 22-2 21-12 12-19 0-19Z"/>${dotsAt(2.6, [-13, -1], [-8, -10], [2, -12.5], [12, -7])}`
  },
  bowl: {
    words: '饭 吃 美食 做饭 厨房 干饭 food cook cooking kitchen noodle ramen',
    art: '<path d="M-21 0H21C20 11 13 18 7 18H-7C-13 18-20 11-21 0ZM-8 22H8M1-4 13-22M8-4 20-19M-16-4C-15-10-7-10-6-4"/>'
  },
  cup: {
    words: '茶 咖啡 奶茶 喝茶 coffee tea cafe latte',
    art: '<path d="M-18-5H10V7A11 11 0 0 1-1 18H-7A11 11 0 0 1-18 7ZM10-2H14A5.500 5.500 0 0 1 14 9H10M-21 22H13M-10-10C-13-14-7-17-10-21M-1-10C-4-14 2-17-1-21"/>'
  },
  bike: {
    words: '骑行 单车 跑步 运动 健身 马拉松 bike cycling running runner marathon fitness',
    art: '<circle cx="-13" cy="8" r="9"/><circle cx="13" cy="8" r="9"/><path d="M-13 8-6-7H8L13 8M-6-7 0 8 8-7M-13 8H0M-10-12H-3M-6-7-7-12M8-7 6-14H12"/>'
  },
  compass: {
    words: '旅 旅行 旅途 旅程 远方 探索 流浪 漫游 travel journey wander explore explorer adventure',
    art: '<circle r="20"/><path d="M0-20V-16M0 20V16M-20 0H-16M20 0H16M10-10 3.500 3.500-10 10-3.500-3.500Z"/><path class="f" d="M10-10 3.500 3.500-3.500-3.500Z"/>'
  },
  butterfly: {
    words: '蝶 梦 蝴蝶 做梦 梦想 butterfly dream dreamer',
    art: '<path d="M0-7C-5-20-22-22-22-11-22-2-11 1 0 1M0-7C5-20 22-22 22-11 22-2 11 1 0 1M0 1C-12 1-17 6-15 13-11 21-2 16 0 5M0 1C12 1 17 6 15 13 11 21 2 16 0 5M0-9V15M0-9-5-19M0-9 5-19"/>'
  },
  heart: {
    common: true,
    words: '爱 心 温暖 love heart',
    art: '<path d="M0 20C-14 10-22 3-22-7A11 11 0 0 1 0-12 11 11 0 0 1 22-7C22 3 14 10 0 20ZM-15-6A5 5 0 0 1-10-11"/>'
  },
  book: {
    words: '书 读书 阅读 看书 书房 文学 小说 book books reading reader novel library literature',
    art: '<path d="M0-12C-6-17-14-18-22-15V14C-14 11-6 12 0 17 6 12 14 11 22 14V-15C14-18 6-17 0-12ZM0-12V17M-16-8C-12-9-9-8-6-6M-16 0C-12-1-9 0-6 2M16-8C12-9 9-8 6-6M16 0C12-1 9 0 6 2"/>'
  },
  nib: {
    common: true,
    words:
      '笔 墨 写作 写字 文字 随笔 日记 手记 笔记 记录 write writer writing journal diary notes words',
    art: '<path d="M0 22-13 0-8-14H8L13 0ZM0 22V5M-8-14V-21H8V-14"/><circle r="4" cy="1"/>'
  },
  bulb: {
    common: true,
    words: '灯 微光 灯塔 想法 思考 灵感 点子 idea ideas think thinking thoughts lamp light',
    art: '<path d="M-7 10C-7 5-14 2-14-7A14 14 0 0 1 14-7C14 2 7 5 7 10ZM-6 15.500H6M-3 21H3M-5-6 0-1 5-6M0-1V10"/>'
  },
  clock: {
    words: '时光 岁月 慢慢 光阴 slow slowly clock moment',
    art: `<circle r="20"/><path d="M0-12V0L8 6M0-20V-17M20 0H17M0 20V17M-20 0H-17"/>${dotsAt(2, [0, 0])}`
  },
  lock: {
    common: true,
    words: '安全 网安 逆向 渗透 黑客 security hacker hacking ctf crypto privacy reverse',
    art: `<rect x="-16" y="-4" width="32" height="24" rx="4"/><path d="M-9-4V-11A9 9 0 0 1 9-11V-4M0 8V13"/>${dotsAt(3, [0, 6.5])}`
  },
  bars: {
    common: true,
    words:
      '数据 金融 量化 投资 统计 经济 增长 data finance quant investing trading growth economics',
    art: '<path d="M-21 20H21M-16 20V8H-8V20M-4 20V-1H4V20M8 20V-10H16V20M-18-2-7-11 1-10 13-21M6-21H13V-14"/>'
  },
  window: {
    common: true,
    words: '前端 全栈 网页 frontend fullstack web css react vue javascript typescript',
    art: `<rect x="-21" y="-17" width="42" height="34" rx="4"/><path d="M-21-8H21M-7-2-13 4-7 10M7-2 13 4 7 10M3-3-3 11"/>${dotsAt(1.7, [-15.5, -12.5], [-10, -12.5])}`
  },
  box: {
    common: true,
    words:
      '后端 开源 架构 运维 云原生 分布式 backend opensource docker kubernetes devops infra cloud java golang rust',
    art: '<path d="M0-22 19-11V11L0 22-19 11V-11ZM-19-11 0 0 19-11M0 0V22M-9.500-16.500 9.500-5.500V2"/>'
  },
  chip: {
    common: true,
    words: '芯片 硬件 嵌入式 电子 单片机 hardware embedded chip iot arduino gpu compiler',
    art: `<rect x="-14" y="-14" width="28" height="28" rx="3"/><rect x="-6" y="-6" width="12" height="12" rx="1"/>${around(4, '<path d="M-7-14V-21M0-14V-21M7-14V-21"/>')}`
  },
  rocket: {
    common: true,
    words: '创业 独立开发 产品 造物 startup founder indie maker builder launch ship product',
    art: '<path d="M0-23C8-16 10-7 9 7H-9C-10-7-8-16 0-23ZM-9-2C-15 2-18 8-17 15L-9 10M9-2C15 2 18 8 17 15L9 10M-4 11C-4 16 0 18 0 23 0 18 4 16 4 11"/><circle cy="-7" r="3.800"/>'
  },
  robot: {
    common: true,
    words: '机器人 智能体 人工智能 ai agent agents robot bot robotics llm',
    art: `<rect x="-17" y="-10" width="34" height="27" rx="6"/><path d="M-6 10H6M0-10V-16M-17-1H-22V8H-17M17-1H22V8H17"/>${dotsAt(3, [-7, 1.5], [7, 1.5], [0, -19])}`
  },
  brain: {
    common: true,
    words:
      '大模型 算法 机器学习 深度学习 ai ml llm nlp algorithm algorithms machinelearning deeplearning research researcher',
    art: '<path d="M0-16C-5-22-14-19-14-12-21-11-23-2-18 2-21 9-15 16-9 14-7 20 0 19 0 14ZM0-16C5-22 14-19 14-12 21-11 23-2 18 2 21 9 15 16 9 14 7 20 0 19 0 14ZM-14-12C-13-8-10-7-7-8M-18 2C-13 0-9 2-8 6M14-12C13-8 10-7 7-8M18 2C13 0 9 2 8 6"/>'
  },
  cap: {
    common: true,
    words:
      '大学 学生 在读 学习 研究生 校园 学院 student university college learning learner study phd master',
    art: `<path d="M0-16 23-6 0 4-23-6ZM-13-1V10C-8 17 8 17 13 10V-1M19-4V11"/>${dotsAt(2.6, [19, 13.5])}`
  }
}

const CJK = /[\u3040-\u30ff\u3400-\u9fff]/
const ENTRIES = Object.entries(LIBRARY).map(([key, e]) => ({
  key,
  ...e,
  words: e.words.split(' ')
}))

/** Where each English word starts and ends; neighbours also count joined ("open source"). */
const tokens = (text: string) => {
  const spans = new Map<string, [from: number, to: number]>()
  const add = (word: string, from: number, to: number) =>
    spans.has(word) || spans.set(word, [from, to])
  let last: [word: string, from: number] | null = null
  for (const { 0: raw, index } of text.matchAll(/[a-z]+/gi)) {
    const word = raw.toLowerCase()
    const end = index + raw.length
    add(word, index, end)
    if (last) add(last[0] + word, last[1], end)
    last = [word, index]
  }
  return spans
}

interface Found {
  at: number
  /** As its author wrote it */
  word: string
}
/** The first of `words` in a text. A single Chinese character is too vague outside a name. */
export function findWord(text: string, words: string[], inName = false): Found | null {
  const latin = tokens(text)
  let best: Found | null = null
  for (const word of words) {
    const cjk = CJK.test(word)
    if (cjk && word.length === 1 && !inName) continue
    const start = text.indexOf(word)
    const [at, end] = (cjk ? [start, start + word.length] : latin.get(word)) ?? [-1, -1]
    if (at >= 0 && (!best || at < best.at)) best = { at, word: text.slice(at, end) }
  }
  return best
}

export interface Person {
  name: string
  intro: string
  host: string
}

export interface Match {
  motif: string
  /** The words that decided it, and where they were written */
  word: string
  from: '名字' | '网址' | '简介'
}

/** The first thing someone says about themselves that has a picture nobody wears yet. */
export function findPicture(who: Person, taken: ReadonlySet<string | null>): Match | null {
  const places: [Match['from'], string][] = [
    ['名字', who.name],
    ['网址', who.host.replace(/\.[a-z]+(?=\/|$)/, '')],
    ['简介', who.intro]
  ]
  const free = ENTRIES.filter((e) => !taken.has(e.key))
  for (const entries of [free.filter((e) => !e.common), free.filter((e) => e.common)])
    for (const [from, text] of places) {
      let best: (Found & { motif: string }) | null = null
      for (const { key, words } of entries) {
        const hit = findWord(text, words, from === '名字')
        if (hit && (!best || hit.at < best.at)) best = { ...hit, motif: key }
      }
      if (best) return { motif: best.motif, word: best.word, from }
    }
  return null
}

/** Parts of an address that say nothing about whose it is. */
const COMMON = new Set(
  'www blog github gitlab gitee pages vercel netlify notion cloudflare com net org edu co dpdns eu'.split(
    ' '
  )
)
/** The part of an address that is the owner's own: `ashu` in ashu.github.io. */
export const ownWord = (host: string) => {
  const labels = host.toLowerCase().split('/')[0].split('.')
  const own = labels.slice(0, -1).filter((l) => !COMMON.has(l))
  const word = own.sort((a, b) => b.length - a.length)[0] ?? labels[0]
  return word.replace(/[^a-z0-9]/g, '')
}

export const hash = (s: string) =>
  [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) >>> 0

const PETALS = { min: 3, max: 12 }
/** True when the crest has exactly one petal per letter. */
export const countable = (word: string) => word.length >= PETALS.min && word.length <= PETALS.max

/** A round family crest with one petal per letter; the letters also decide its shape. */
export function crest(host: string): string {
  const word = ownWord(host)
  const n = Math.max(PETALS.min, Math.min(PETALS.max, word.length))
  const r = rng(hash(word))
  // petals start further out when there are many, so they do not run together
  const a = n > 8 ? 8 : 5
  const w = Math.min(9, 18 * Math.sin(Math.PI / n))
  const mid = -(a + 22) / 2
  const round = (k: number) =>
    `<path d="M0${-a}C${n1(-k * 1.25)} ${n1(mid + 2)} ${n1(-k * 1.1)}-22 0-22S${n1(k * 1.25)} ${n1(mid + 2)} 0${-a}Z"/>`
  const pointed = `<path d="M0${-a}C${n1(-w * 1.2)} ${n1(mid + 3)} ${n1(-w * 0.9)} ${n1(mid - 4)} 0-23 ${n1(w * 0.9)} ${n1(mid - 4)} ${n1(w * 1.2)} ${n1(mid + 3)} 0${-a}Z"/>`
  const cherry = `<path d="M0${-a}C${n1(-w * 1.5)} ${n1(mid + 1)} ${n1(-w)}-21 ${n1(-w * 0.4)}-22L0-18 ${n1(w * 0.4)}-22C${n1(w)}-21 ${n1(w * 1.5)} ${n1(mid + 1)} 0${-a}Z"/>`
  const pin = `<path d="M0${-a}V${n1(-22 + w)}"/><circle cy="${n1(-22 + w / 2)}" r="${n1(Math.min(5, w / 2))}"/>`
  // each petal, and the most of them that still leave a gap for something in between
  const [petal, roomy] = (
    [
      [round(w), 5],
      [pointed, 5],
      [cherry, 4],
      [pin, 8],
      [`<g class="f">${round(w * 0.5)}</g>`, 8],
      [pointed + (n > 8 ? '' : `<path d="M0${-a - 1}V-15"/>`), 5]
    ] as const
  )[Math.floor(r() * 6)]
  const between =
    n > roomy ? '' : ['', dot(-20, n > 6 ? 1.5 : 2), '<path d="M0-16V-21"/>'][Math.floor(r() * 3)]
  const heart = [
    '<circle class="f" r="3"/>',
    `<circle r="4.500" fill="${PAPER}"/>`,
    `<circle r="5" fill="${PAPER}"/><circle class="f" r="1.600"/>`
  ][Math.floor(r() * 3)]
  return around(n, petal) + (between && around(n, between, 180 / n)) + heart
}
