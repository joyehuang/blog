import { fileURLToPath } from 'node:url'
import type { AstroIntegration } from 'astro'
import { rehypeHeadingIds } from '@astrojs/markdown-remark'
import react from '@astrojs/react'
import sitemap from '@astrojs/sitemap'
import vercel from '@astrojs/vercel'
import AstroPureIntegration from 'astro-pure'
import { defineConfig } from 'astro/config'
import rehypeKatex from 'rehype-katex'
import remarkCjkFriendly from 'remark-cjk-friendly'
import remarkMath from 'remark-math'

import { VENDOR as JOJO_VENDOR, prepareJojoWeb } from './scripts/jojo/jojo-web.mjs'
import { buildSeo } from './scripts/seo/build.mjs'
import { devCommentsIntegration } from './src/lib/dev-comments/middleware'
import { sectionMetadata } from './src/lib/seo/metadata'
// Others
// import { visualizer } from 'rollup-plugin-visualizer'

// Local integrations
// Local rehype & remark plugins
import rehypeAutolinkHeadings from './src/plugins/rehype-auto-link-headings.ts'
import remarkReadingTime from './src/plugins/remark-reading-time.ts'
// Shiki
import {
  addCopyButton,
  addLanguage,
  addTitle,
  transformerNotationDiff,
  transformerNotationHighlight,
  updateStyle
} from './src/plugins/shiki-transformers.ts'
import config from './src/site.config.ts'

const excludedSitemapPathPatterns = [
  /^\/(?:en\/)?404\/?$/,
  /^\/(?:en\/)?search\/?$/,
  /^\/api(?:\/|$)/,
  /^\/\.well-known\/joye-manifest\.json$/
]

const shouldIncludeInSitemap = (page: string) => {
  const { pathname } = new URL(page)
  return !excludedSitemapPathPatterns.some((pattern) => pattern.test(pathname))
}

const exposeSingleSitemap = (): AstroIntegration => ({
  name: 'expose-single-sitemap',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      const outputDir = fileURLToPath(dir)
      await buildSeo(
        outputDir,
        process.env,
        ['/about', '/en/about'].map((path) => ({
          path,
          ...sectionMetadata(path),
          noindex: false,
          alternates: [
            { lang: 'zh-CN', url: 'https://www.joyehuang.me/about' },
            { lang: 'en', url: 'https://www.joyehuang.me/en/about' },
            { lang: 'x-default', url: 'https://www.joyehuang.me/about' }
          ],
          sources: [
            `src/pages${path}/index.astro`,
            'src/components/about/Substats.astro',
            'src/components/about/ToolSection.astro'
          ]
        }))
      )
    }
  }
})

const bilingualReadingTime = (): AstroIntegration => ({
  name: 'bilingual-reading-time',
  hooks: {
    'astro:config:setup': ({ updateConfig }) => {
      // Run after astro-pure's reading-time plugin so this bilingual estimate wins.
      updateConfig({
        markdown: {
          remarkPlugins: [remarkReadingTime]
        }
      })
    }
  }
})

// Jojo (private character package). Absent package or PUBLIC_JOJO=0 → the site
// builds exactly as before (old intro + ASCII mascot); see docs/jojo.md.
const jojoWeb = await prepareJojoWeb()
const JOJO = jojoWeb.available && process.env.PUBLIC_JOJO !== '0'
const JOJO_REVIEW = JOJO && process.env.PUBLIC_JOJO_REVIEW === '1'
console.log(
  `[jojo] ${JOJO ? `on (@joyehuang/jojo-web ${jojoWeb.version}, ${jojoWeb.source})` : `off (${jojoWeb.source})`}${JOJO_REVIEW ? ' + review tools' : ''}`
)
const jojoAlias = (entry: 'runtime' | 'static') =>
  JOJO
    ? `${JOJO_VENDOR}/${entry}.js`
    : fileURLToPath(
        new URL(
          `./src/lib/jojo/fallback/${entry === 'runtime' ? 'runtime.tsx' : 'static.ts'}`,
          import.meta.url
        )
      )

const LAB_HOME = 'https://joyehuang.dev/frontend/lab/'
const LAB_SLUGS = [
  'delayed-spinner',
  'generous-hit-area',
  'info-hierarchy',
  'no-animation-for-frequent',
  'origin-aware-popover',
  'skeleton-screens',
  'smooth-typing',
  'status-shapes',
  'tabular-numbers',
  'theme-icon-swap'
]
const labRedirects = Object.fromEntries(
  ['/lab', '/en/lab'].flatMap((base) => [
    [base, LAB_HOME],
    ...LAB_SLUGS.map((slug) => [`${base}/${slug}`, `https://joyehuang.dev/frontend/${slug}/`]),
    // old list pages (/lab/2) and anything unknown
    [`${base}/[...id]`, LAB_HOME]
  ])
)

// https://astro.build/config
export default defineConfig({
  // Top-Level Options
  site: 'https://www.joyehuang.me',
  // base: '/docs',
  trailingSlash: 'never',

  // /archive/* was renamed to /notes/* in July 2026 (#60); old URLs are still
  // indexed and linked, so send them (and their link equity) to the new home.
  redirects: {
    '/archive': '/notes',
    '/archive/0426-openharness-phase1-architecture-notes':
      '/blog/20260410---openharnessphase1/post',
    '/archive/[...id]': '/notes/[...id]',
    '/en/archive': '/en/notes',
    '/en/archive/[...id]': '/en/notes/[...id]',

    // Lab moved out to its own site; every write-up kept its slug there.
    ...labRedirects
  },

  // Adapter
  // https://docs.astro.build/en/guides/deploy/
  // 1. Vercel (serverless)
  adapter: vercel(),
  output: 'server',
  // 2. Vercel (static)
  // adapter: vercelStatic(),
  // 3. Local (standalone)
  // adapter: node({ mode: 'standalone' }),
  // output: 'server',
  // ---

  image: {
    service: {
      entrypoint: 'astro/assets/services/sharp'
    }
  },

  integrations: [
    sitemap({
      filter: shouldIncludeInSitemap
    }),
    exposeSingleSitemap(),
    // astro-pure will automatically add sitemap, mdx & unocss
    AstroPureIntegration(config),
    bilingualReadingTime(),
    devCommentsIntegration(),
    react()
  ],
  // root: './my-project-directory',

  // Prefetch Options
  prefetch: true,
  // Server Options
  server: {
    host: true
  },
  // Markdown Options
  markdown: {
    // remark-cjk-friendly：修复 **加粗** 紧贴全角标点时不渲染的 CommonMark flanking 问题
    remarkPlugins: [remarkMath, remarkCjkFriendly],
    rehypePlugins: [
      [rehypeKatex, {}],
      rehypeHeadingIds,
      [
        rehypeAutolinkHeadings,
        {
          behavior: 'append',
          properties: { className: ['anchor'] },
          content: { type: 'text', value: '#' }
        }
      ]
    ],
    // https://docs.astro.build/en/guides/syntax-highlighting/
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark'
      },
      transformers: [
        transformerNotationDiff(),
        transformerNotationHighlight(),
        updateStyle(),
        addTitle(),
        addLanguage(),
        addCopyButton(2000)
      ]
    }
  },
  experimental: {
    contentIntellisense: true
  },
  vite: {
    define: {
      'import.meta.env.DRAFT_PREVIEW': JSON.stringify(process.env.VERCEL_ENV === 'preview'),
      __JOJO__: JSON.stringify(JOJO),
      __JOJO_REVIEW__: JSON.stringify(JOJO_REVIEW)
    },
    plugins: [
      //   visualizer({
      //     emitFile: true,
      //     filename: 'stats.html'
      //   })
    ],
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@jojo-web/runtime': jojoAlias('runtime'),
        '@jojo-web/static': jojoAlias('static')
      }
    },
    ssr: {
      external: ['@resvg/resvg-js'],
      noExternal: ['satori']
    },
    optimizeDeps: {
      include: [
        // Jojo's vendor runtime and intro import these; pre-bundle them so a late
        // discovery never re-optimizes into a second React copy in dev
        'react',
        'react/jsx-runtime',
        'react-dom/client',
        'satori',
        'linebreak',
        'base64-js',
        'unicode-trie',
        'unicode-properties',
        '@waline/client',
        'recaptcha-v3'
      ],
      esbuildOptions: {
        plugins: [
          {
            name: 'externalize-virtual-modules',
            setup(build) {
              build.onResolve({ filter: /^virtual:/ }, (args) => ({
                path: args.path,
                external: true
              }))
            }
          }
        ]
      }
    }
  }
})
