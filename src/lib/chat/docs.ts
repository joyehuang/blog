import { getCollection } from 'astro:content'
import { published } from '@/lib/seo/drafts'
import links from 'public/links.json'

import config from '@/site-config'

import { Knowledge, stripAstro, stripMdx, type Doc, type DocKind, type Lang } from './knowledge'

/**
 * Jojo's knowledge is the site itself: the published content collections and
 * the source of the standing pages, compiled into the server bundle. There is
 * no snapshot and no sync step — publishing a post is a deploy, and a deploy
 * is what updates Jojo.
 */
const PAGE_SOURCES = import.meta.glob<string>(
  [
    '/src/pages/index.astro',
    '/src/pages/{about,contact,projects,links,agent-teams}/index.astro',
    '/src/pages/en/index.astro',
    '/src/pages/en/{about,contact,projects,links}/index.astro'
  ],
  { query: '?raw', import: 'default', eager: true }
)

const PAGE_META: Record<string, Record<Lang, [title: string, description: string]>> = {
  '/': {
    zh: ['首页', '产品夹夹、直播安排、实习与工作经历、教育背景、技能'],
    en: ['Home', 'Work experience, education, skills']
  },
  '/about': {
    zh: ['关于 Joye', '自我介绍、爱好、社交账号、日常工具'],
    en: ['About Joye', 'Bio, hobbies, social accounts, tools']
  },
  '/contact': {
    zh: ['联系 Joye', '粉丝群、微信、付费咨询怎么约、加好友须知'],
    en: ['Contact Joye', 'How to reach Joye, paid consulting']
  },
  '/projects': {
    zh: ['项目', '开源项目、产品、比赛、赞助'],
    en: ['Projects', 'Open source, products, sponsorship']
  },
  '/links': {
    zh: ['友情链接', '友链列表，怎么申请 / 添加友链'],
    en: ['Friend links', 'Friend links and how to apply']
  },
  '/agent-teams': {
    zh: ['Summer of Agents 比赛', '第一届 Joye 粉丝 Agent 比赛的赛道与各队项目'],
    en: ['Summer of Agents', 'The first fan agent competition']
  }
}

const day = (d: Date | undefined) => d?.toISOString().slice(0, 10)

function friendLinks(lang: Lang): string {
  const tips = (config.integ.links?.applyTip ?? [])
    .map(({ name, val }) => `- ${name}: ${val}`)
    .join('\n')
  const friends = links.friends[0].link_list.map((f) => `- ${f.name}: ${f.link}`).join('\n')
  return lang === 'zh'
    ? `## 申请友链\n1. 先在你的站点加上本站，信息：\n${tips}\n2. 在本页「Apply Links」表单填名字、网址、一句话介绍、头像地址并提交。系统会自动核验你的站点是否已加上本站，通过后自动上线，不用留言。\n\n## 现有友链\n${friends}`
    : `## Apply for a friend link\n1. Add this site to yours first:\n${tips}\n2. Fill in the form under "Apply Links" on this page. The backlink is verified automatically and the link goes live once it passes.\n\n## Current friend links\n${friends}`
}

function pages(): Doc[] {
  return Object.entries(PAGE_SOURCES).flatMap(([file, source]) => {
    const route = file.replace('/src/pages', '').replace(/\/index\.astro$/, '')
    const lang: Lang = /^\/en(\/|$)/.test(route) ? 'en' : 'zh'
    const key = route.replace(/^\/en(?=\/|$)/, '') || '/'
    const meta = PAGE_META[key]
    if (!meta) return []
    const body = stripAstro(source)
    return [
      {
        path: route || '/',
        kind: 'page' as const,
        lang,
        title: meta[lang][0],
        description: meta[lang][1],
        key: `page:${key}`,
        body: key === '/links' ? `${friendLinks(lang)}\n\n${body}` : body
      }
    ]
  })
}

async function load(): Promise<Knowledge> {
  const [blog, blogEn, notes, notesEn, thoughts, talks, lab] = await Promise.all([
    getCollection('blog', published),
    getCollection('blogEn', published),
    getCollection('notes', published),
    getCollection('notesEn', published),
    getCollection('thoughts', published),
    getCollection('talks', published),
    getCollection('lab', published)
  ])
  type Entry = { id: string; body?: string; data: { title: string; tags?: string[] } }
  const doc = <E extends Entry>(
    e: E,
    kind: DocKind,
    lang: Lang,
    path: string,
    key: string,
    description?: string,
    date?: Date
  ): Doc => ({
    path,
    kind,
    lang,
    title: e.data.title,
    description,
    date: day(date),
    tags: e.data.tags,
    key: `${kind}:${key}`,
    body: stripMdx(e.body ?? '')
  })
  return new Knowledge([
    ...pages(),
    ...blog.map((e) =>
      doc(e, 'blog', 'zh', `/blog/${e.id}`, e.id, e.data.description, e.data.publishDate)
    ),
    ...blogEn.flatMap((e) => {
      const key = e.data.translationKey
      return key
        ? [doc(e, 'blog', 'en', `/en/blog/${key}`, key, e.data.description, e.data.publishDate)]
        : []
    }),
    ...notes.map((e) =>
      doc(e, 'notes', 'zh', `/notes/${e.id}`, e.id, e.data.description, e.data.date)
    ),
    ...notesEn.flatMap((e) => {
      const key = e.data.translationKey
      return key
        ? [doc(e, 'notes', 'en', `/en/notes/${key}`, key, e.data.description, e.data.date)]
        : []
    }),
    ...thoughts.map((e) =>
      doc(e, 'thoughts', 'zh', `/thoughts/${e.id}`, e.id, e.data.description, e.data.date)
    ),
    ...lab.map((e) => doc(e, 'lab', 'zh', `/lab/${e.id}`, e.id, e.data.blurb, e.data.date)),
    ...talks.map((e) => {
      const d = doc(
        e,
        'talks',
        'zh',
        `/talks#talk-${e.data.episode}`,
        e.id,
        e.data.subtitle,
        e.data.date
      )
      const extra = [
        `状态：${e.data.status === 'upcoming' ? '未开始' : '已结束'}`,
        e.data.topics.length ? `话题：${e.data.topics.join('、')}` : '',
        e.data.postUrl ? `文字版：${e.data.postUrl}` : '',
        e.data.video ? `录屏：https://www.bilibili.com/video/${e.data.video.bvid}` : '',
        ...e.data.takeaways.map((t) => `- ${t.title}${t.desc ? `：${t.desc}` : ''}`)
      ]
      return { ...d, body: [d.body, ...extra].filter(Boolean).join('\n') }
    })
  ])
}

let cached: Promise<Knowledge> | undefined
/** Built once per server instance; rebuilt per call in dev so edits show up. */
export function knowledge(): Promise<Knowledge> {
  if (import.meta.env.DEV) return load()
  cached ??= load().catch((e) => {
    cached = undefined
    throw e
  })
  return cached
}
