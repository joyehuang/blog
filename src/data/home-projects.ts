/**
 * Repositories shown in the home page Projects section (both languages).
 * Public repos only. Joye Lab sits above them with its own card.
 */
export type HomeLocale = 'zh' | 'en'

interface HomeRepo {
  /** `owner/name` on GitHub */
  repo: string
  heading: string
  description: Record<HomeLocale, string>
  /** star count on 2026-12-24, shown when GitHub can't be reached at build time */
  fallbackStars: number
}

export const homeRepos: HomeRepo[] = [
  {
    repo: 'joyehuang/minimind-notes',
    heading: 'minimind-notes',
    description: {
      zh: '从零构建 LLM：Transformer、Pretraining、SFT 的原理与对照实验',
      en: 'Building an LLM from scratch: Transformer, pretraining and SFT, with side-by-side experiments'
    },
    fallbackStars: 239
  },
  {
    repo: 'joyehuang/Learn-Open-Harness',
    heading: 'Learn-Open-Harness',
    description: {
      zh: 'OpenHarness 零基础交互式教程，12 章讲完 Agent Loop、Memory 和多 Agent',
      en: 'An interactive OpenHarness tutorial in 12 chapters: agent loop, tools, memory, multi-agent'
    },
    fallbackStars: 50
  },
  {
    repo: 'Joye-Co/qqbot',
    heading: 'qqbot (jiajia.fun)',
    description: {
      zh: '把 QQ 群讨论沉淀成可搜索的知识库和 MCP Server，jiajia.fun 背后的代码',
      en: 'Turns QQ group discussions into a searchable knowledge base and MCP server; the code behind jiajia.fun'
    },
    fallbackStars: 38
  },
  {
    repo: 'joyehuang/skills',
    heading: 'skills',
    description: {
      zh: '我自己在用的 Agent Skills：代码审查、联网搜索、手绘风 UI、终端风幻灯片等',
      en: 'Agent skills I actually use: code review, web search, hand-drawn UI, terminal-style slides and more'
    },
    fallbackStars: 13
  },
  {
    repo: 'joyehuang/ego-browser-linux',
    heading: 'ego-browser-linux',
    description: {
      zh: '让 AI Agent 在 Linux 服务器上用真实 Chrome，带网页控制台和隔离的测试环境',
      en: 'Real headed Chrome for AI agents on a Linux server, with a web console and isolated profiles'
    },
    fallbackStars: 4
  },
  {
    repo: 'joyehuang/jojo-friends',
    heading: 'Jojo & Friends',
    description: {
      zh: '26 个原创角色的 SVG / React 组件，每个都有 16 种表情和 6 种状态',
      en: '26 original characters as SVG and React components, each with 16 emotions and 6 statuses'
    },
    fallbackStars: 2
  },
  {
    repo: 'joyehuang/murmur',
    heading: 'Murmur',
    description: {
      zh: '给 Personal Agent 的 Mac 语音输入：MLX 本地识别，决策模型路由润色，碎碎念单独收',
      en: 'Mac dictation for personal agents: fast local MLX, decision-routed polish, a murmur lane'
    },
    fallbackStars: 0
  }
]

async function fetchStars({ repo, fallbackStars }: HomeRepo) {
  try {
    const res = await fetch(`https://api.github.com/repos/${repo}`, {
      headers: { Accept: 'application/vnd.github+json' }
    })
    if (!res.ok) return fallbackStars
    const data = (await res.json()) as { stargazers_count?: number }
    return data.stargazers_count ?? fallbackStars
  } catch {
    return fallbackStars
  }
}

let stars: Promise<number[]> | undefined

/** Star counts are fetched once per build and shared by the zh and en pages. */
export async function getHomeRepos(lang: HomeLocale) {
  stars ??= Promise.all(homeRepos.map(fetchStars))
  const counts = await stars
  return homeRepos.map((r, i) => ({
    repo: r.repo,
    heading: r.heading,
    description: r.description[lang],
    stars: counts[i]
  }))
}
