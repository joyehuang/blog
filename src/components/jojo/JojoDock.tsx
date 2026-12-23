import { trackOnce } from '@/lib/jojo/analytics'
import { statusForPhase, type ChatAdapter } from '@/lib/jojo/chat/types'
import { createUnavailableChat } from '@/lib/jojo/chat/unavailable'
import { guideStops, type Stop } from '@/lib/jojo/guide'
import {
  currentMode,
  JOJO_EVENTS,
  JOJO_KEYS,
  modeHas,
  readStored,
  stillReason,
  writeStored,
  type DockStateDetail,
  type IntroEventDetail
} from '@/lib/jojo/keys'
import { initialPoke, poke } from '@/lib/jojo/poke'
import { dockPresence, isEditable, keyboardLikelyOpen, type Presence } from '@/lib/jojo/presence'
import { createStepPlayer, type Step } from '@/lib/jojo/steps'
import type { EmotionId, StatusId } from '@jojo-web/runtime'
import { useCallback, useEffect, useId, useRef, useState, type ComponentType } from 'react'

import type JojoChatView from './JojoChat'
import JojoGuide from './JojoGuide'
import LazyJojo, { loadJojoRuntime, useStill } from './LazyJojo'

import './jojo.css'
import './dock.css'

export interface DockLinks {
  latest: { title: string; href: string } | null
  /** a pool of real post URLs for "surprise me" */
  pool: string[]
  about: string
}

interface Props {
  lang: 'zh' | 'en'
  links: DockLinks
  /** the page hosts the intro (so "replay" is offered) */
  home: boolean
  /** review builds only: reviewers can preview chat states */
  review?: boolean
  /** build-time SVG of the calm dock Jojo (shown until the engine is needed) */
  staticSvg: string
}

const COPY = {
  zh: {
    open: '打开 Jojo 小菜单',
    close: '收起 Jojo 小菜单',
    tagline: 'Joye 的小伙伴，在这儿陪你逛。',
    nav: 'Jojo 带路',
    latest: '最新一篇',
    random: '随便翻一篇',
    who: 'Jojo 是谁',
    replay: '再看一次开场',
    chatTitle: '聊天',
    chatState: '还没接上',
    chatNote: '现在不能发消息；等接上了，Jojo 会在这里回答。',
    newChat: '新对话',
    poke: '戳一下',
    tuck: '先躲一下',
    back: '叫 Jojo 回来',
    preview: '状态预览 · 仅演示，未连接任何 Agent',
    guide: '带我逛逛首页'
  },
  en: {
    open: 'Open the Jojo menu',
    close: 'Close the Jojo menu',
    tagline: "Joye's little companion, keeping you company.",
    nav: 'Jojo shortcuts',
    latest: 'Latest post',
    random: 'Surprise me',
    who: 'Who is Jojo?',
    replay: 'Replay the intro',
    chatTitle: 'Chat',
    chatState: 'not connected yet',
    chatNote: "You can't send messages right now. Once chat is connected, Jojo will answer here.",
    newChat: 'New chat',
    poke: 'Poke',
    tuck: 'Hide for now',
    back: 'Bring Jojo back',
    preview: 'State preview · demo only, no agent connected',
    guide: 'Show me around'
  }
} as const

/**
 * Scheme B — the resident dock. A small Jojo in the bottom-right corner that
 * opens into a chat about the site plus a few real shortcuts. The chat area is
 * driven by a `ChatAdapter`: the first time the panel opens it asks the server
 * whether chat is on, and only then loads the chat code and shows an input box.
 * Otherwise it stays on the "unavailable" adapter and says so — no fake typing,
 * no fake reply. Presence rules (lib/jojo/presence.ts): hidden while the intro
 * runs or an in-flow Jojo is on screen, while typing or with the soft keyboard
 * up, and over the comment box on phones; the visitor can tuck it away.
 * Reduced motion or Save-Data: no prefetch, no replay entry; a tap still swaps
 * to a static face. Face runs go through a step player (late downloads, newer
 * taps and unmount never leave a stray timer or a pretend reaction).
 */
export default function JojoDock({ lang, links, home, review = false, staticSvg }: Props) {
  const t = COPY[lang]
  const panelId = useId()
  const [enabled, setEnabled] = useState(false)
  const [open, setOpen] = useState(false)
  const [tucked, setTucked] = useState(false)
  const [introRunning, setIntroRunning] = useState(false)
  const [anchorInView, setAnchorInView] = useState(false)
  const [commentsInView, setCommentsInView] = useState(false)
  const [editing, setEditing] = useState(false)
  const [keyboard, setKeyboard] = useState(false)
  const [compact, setCompact] = useState(false)
  const [emotion, setEmotion] = useState<EmotionId>('calm')
  const [previewStatus, setPreviewStatus] = useState<StatusId | null>(null)
  // "带我逛逛": Jojo leaves the corner and walks the page (JojoGuide); the
  // dock stays away until Jojo is back
  const [guide, setGuide] = useState<{
    stops: Stop[]
    from: { x: number; y: number; w: number; h: number }
  } | null>(null)
  const [guiding, setGuiding] = useState(false)
  const still = useStill()
  // each intent counts, so a later intent asks again after a failed download
  const [live, setLive] = useState(0)
  const wake = useCallback(() => {
    setLive((n) => n + 1)
    void loadJojoRuntime().catch(() => {})
  }, [])
  const [adapter, setAdapter] = useState<ChatAdapter>(createUnavailableChat)
  const [ChatView, setChatView] = useState<ComponentType<
    Parameters<typeof JojoChatView>[0]
  > | null>(null)
  const chatAsked = useRef(false)
  const [composing, setComposing] = useState(false)
  // text selected on the page when the visitor reached for Jojo
  const [selection, setSelection] = useState('')
  const [chat, setChat] = useState(() => adapter.getState())
  const rootRef = useRef<HTMLDivElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)
  const navRef = useRef<HTMLElement>(null)
  // which Jojo opened the panel: focus goes back there on close
  const openedFrom = useRef<DockStateDetail['from']>('dock')
  const pokeState = useRef(initialPoke())
  const player = useRef<ReturnType<typeof createStepPlayer> | null>(null)

  useEffect(() => {
    setChat(adapter.getState())
    return adapter.subscribe(setChat)
  }, [adapter])
  useEffect(() => () => adapter.dispose(), [adapter])

  // the first open connects the chat, if the server has one
  useEffect(() => {
    if (!open || chatAsked.current) return
    chatAsked.current = true
    void (async () => {
      try {
        const [site, view] = await Promise.all([
          import('@/lib/jojo/chat/site'),
          import('./JojoChat')
        ])
        if (!(await site.chatAvailable())) return
        setChatView(() => view.default)
        setAdapter(site.createSiteChat())
      } catch {
        // failed to load: the shortcuts still work, a later open asks again
        chatAsked.current = false
      }
    })()
  }, [open])

  // mode, tucked state, intro
  useEffect(() => {
    setEnabled(modeHas(currentMode(), 'b'))
    setTucked(readStored(JOJO_KEYS.dock) === 'tucked')
    const html = document.documentElement
    const sync = () =>
      setIntroRunning(['armed', 'running'].includes(html.getAttribute('data-jojo-intro') ?? ''))
    sync()
    const onIntro = (e: Event) => {
      const d = (e as CustomEvent<IntroEventDetail>).detail
      if (d.phase === 'start') setIntroRunning(true)
      if (d.phase === 'end') setIntroRunning(false)
    }
    document.addEventListener(JOJO_EVENTS.intro, onIntro)
    const mo = new MutationObserver(sync)
    mo.observe(html, { attributes: true, attributeFilter: ['data-jojo-intro'] })
    return () => {
      document.removeEventListener(JOJO_EVENTS.intro, onIntro)
      mo.disconnect()
    }
  }, [])

  // what is on screen: in-flow Jojo anchors, the comment box
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return
    const seen = new Set<Element>()
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) seen.add(e.target)
        else seen.delete(e.target)
      }
      setAnchorInView([...seen].some((el) => el.hasAttribute('data-jojo-anchor')))
      setCommentsInView([...seen].some((el) => el.id === 'waline'))
    })
    const watch = () => {
      document.querySelectorAll('[data-jojo-anchor], #waline').forEach((el) => {
        if (!rootRef.current?.contains(el)) io.observe(el)
      })
    }
    watch()
    // islands (the hero seat) may mount after us
    const late = window.setTimeout(watch, 1500)
    return () => {
      window.clearTimeout(late)
      io.disconnect()
    }
  }, [])

  // typing elsewhere, soft keyboard, compact width
  useEffect(() => {
    const onFocus = () => {
      const a = document.activeElement
      setEditing(isEditable(a) && !rootRef.current?.contains(a))
    }
    const onBlur = () => window.setTimeout(onFocus, 0)
    document.addEventListener('focusin', onFocus)
    document.addEventListener('focusout', onBlur)
    const vv = window.visualViewport
    const onVV = () => {
      setKeyboard(keyboardLikelyOpen(window.innerHeight, vv?.height))
      // fixed elements sit behind an iOS keyboard: lift the dock by its height
      const covered = vv ? Math.max(0, window.innerHeight - vv.height - vv.offsetTop) : 0
      rootRef.current?.style.setProperty('--jd-kb', `${Math.round(covered)}px`)
    }
    vv?.addEventListener('resize', onVV)
    vv?.addEventListener('scroll', onVV)
    const mq = window.matchMedia('(max-width: 640px)')
    const onMq = () => setCompact(mq.matches)
    onMq()
    mq.addEventListener('change', onMq)
    return () => {
      document.removeEventListener('focusin', onFocus)
      document.removeEventListener('focusout', onBlur)
      vv?.removeEventListener('resize', onVV)
      vv?.removeEventListener('scroll', onVV)
      mq.removeEventListener('change', onMq)
    }
  }, [])

  // review-only state preview
  useEffect(() => {
    if (!review) return
    const on = (e: Event) =>
      setPreviewStatus((e as CustomEvent<{ status: StatusId | null }>).detail.status)
    document.addEventListener(JOJO_EVENTS.reviewStatus, on)
    return () => document.removeEventListener(JOJO_EVENTS.reviewStatus, on)
  }, [review, wake])

  const presence: Presence = dockPresence({
    enabled,
    tucked,
    introRunning,
    anchorInView,
    editingElsewhere: editing,
    keyboardOpen: keyboard,
    composing,
    commentsInView,
    compact,
    open,
    guiding
  })

  // tell the page (back-to-top stacks above a shown dock)
  useEffect(() => {
    const html = document.documentElement
    html.setAttribute('data-jojo-dock', presence)
    return () => html.removeAttribute('data-jojo-dock')
  }, [presence])

  // hiding closes the panel (typing, keyboard, intro)
  useEffect(() => {
    if (presence === 'hidden' && open) setOpen(false)
  }, [presence, open])

  // tell the hero seat (it steps out while the panel it opened is up)
  useEffect(() => {
    document.dispatchEvent(
      new CustomEvent<DockStateDetail>(JOJO_EVENTS.dockState, {
        detail: { open, from: openedFrom.current }
      })
    )
  }, [open])

  const closePanel = useCallback((focusOpener: boolean) => {
    setOpen(false)
    if (!focusOpener) return
    if (openedFrom.current === 'hero') {
      document.querySelector<HTMLElement>('[data-jojo-seat] button')?.focus()
    } else {
      toggleRef.current?.focus()
    }
  }, [])

  // Esc and outside clicks close the panel
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closePanel(true)
    }
    const onDown = (e: PointerEvent) => {
      const target = e.target as Element
      // the hero seat toggles the panel itself
      if (target.closest?.('[data-jojo-seat]')) return
      if (!rootRef.current?.contains(target)) closePanel(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onDown)
    }
  }, [open, closePanel])

  useEffect(() => {
    const p = createStepPlayer({
      load: loadJojoRuntime,
      apply: (s) => setEmotion(s.emotion),
      setTimeout: (cb, ms) => window.setTimeout(cb, ms),
      clearTimeout: (id) => window.clearTimeout(id)
    })
    player.current = p
    return () => {
      p.dispose()
      player.current = null
    }
  }, [])

  const playSteps = (steps: Step[]) => {
    wake()
    void player.current?.play(steps)
  }
  // no prefetch while still: the engine loads only on an explicit tap
  const prefetch = () => {
    if (!stillReason()) wake()
  }

  // a tap on Jojo clears the page selection, so pick it up on the way down
  const grabSelection = () => {
    if (open) return
    const picked = window.getSelection()
    const text = picked?.toString().trim() ?? ''
    const inPage = picked?.anchorNode && document.querySelector('main')?.contains(picked.anchorNode)
    setSelection(inPage && text.length > 1 ? text.slice(0, 1500) : '')
  }

  const toggle = () => {
    const next = !open
    openedFrom.current = 'dock'
    setOpen(next)
    if (next) {
      playSteps([{ emotion: 'happy', ms: 700 }])
      trackOnce('jojo_dock_action', { surface: 'jojo_dock', action: 'open' })
    }
  }

  // the hero seat's Jojo opens the same panel (it hops over to the corner).
  // Not taken while the dock must stay away (intro, typing, keyboard): the
  // seat then falls back to a poke.
  const heroToggle = useRef<() => boolean>(() => false)
  heroToggle.current = () => {
    if (!enabled || introRunning || editing || keyboard) return false
    if (open) {
      closePanel(true)
      return true
    }
    openedFrom.current = 'hero'
    setOpen(true)
    playSteps([{ emotion: 'happy', ms: 700 }])
    trackOnce('jojo_dock_action', { surface: 'home_hero', action: 'open' })
    return true
  }
  // opened from afar: move focus into the panel once it is no longer inert
  useEffect(() => {
    if (!open || openedFrom.current !== 'hero') return
    navRef.current?.querySelector<HTMLElement>('a, button')?.focus({ preventScroll: true })
  }, [open])
  useEffect(() => {
    const on = (e: Event) => {
      if (heroToggle.current()) e.preventDefault()
    }
    document.addEventListener(JOJO_EVENTS.dockToggle, on)
    return () => document.removeEventListener(JOJO_EVENTS.dockToggle, on)
  }, [])
  const onPoke = () => {
    const r = poke(pokeState.current, performance.now())
    pokeState.current = r.state
    if (r.ignored) return
    playSteps(r.steps)
    trackOnce('jojo_poke', { surface: 'jojo_dock' })
  }
  const onTuck = () => {
    writeStored(JOJO_KEYS.dock, 'tucked')
    setOpen(false)
    setTucked(true)
    trackOnce('jojo_dock_action', { surface: 'jojo_dock', action: 'tuck' })
  }
  const onRestore = () => {
    writeStored(JOJO_KEYS.dock, null)
    setTucked(false)
    trackOnce('jojo_dock_action', { surface: 'jojo_dock', action: 'restore' })
    window.requestAnimationFrame(() => toggleRef.current?.focus())
  }
  const onRandom = () => {
    const pool = links.pool.filter((h) => h !== location.pathname)
    if (!pool.length) return
    location.assign(pool[Math.floor(Math.random() * pool.length)])
  }
  const onReplay = () => {
    setOpen(false)
    trackOnce('intro_replay', {
      surface: 'intro_overlay',
      target: 'jojo_tour',
      source: 'replay',
      variant: 'jojo_tour',
      trigger: 'replay'
    })
    document.dispatchEvent(new CustomEvent(JOJO_EVENTS.introReplay))
  }

  const onGuide = () => {
    const ids = Array.from(document.querySelectorAll<HTMLElement>('[data-jojo-stop]')).map(
      (el) => el.dataset.jojoStop ?? ''
    )
    const stops = guideStops(ids, lang)
    if (!stops.length) return
    // Jojo takes off from where the corner Jojo is drawn
    const r = toggleRef.current?.querySelector('svg')?.getBoundingClientRect()
    const from = r
      ? { x: r.left, y: r.top, w: r.width, h: r.height }
      : { x: window.innerWidth - 70, y: window.innerHeight - 70, w: 38, h: 38 }
    setOpen(false)
    setGuide({ stops, from })
    setGuiding(true)
  }
  const onGuideHandoff = useCallback(() => setGuiding(false), [])
  const onGuideDone = useCallback(() => setGuide(null), [])

  // Always return an element: Astro's React renderer identifies React
  // components by rendering them, and a bare `null` on the server fails that.
  if (!enabled) return <div className='jojo-dock' data-presence='hidden' hidden />

  const chatting = !!ChatView && adapter.capabilities.compose
  const talked = chatting && chat.messages.length > 0
  const realStatus = statusForPhase(chat.phase)
  const status = previewStatus ?? realStatus
  // reduced motion / Save-Data: the intro would be refused, so do not offer it
  const canReplay = home && modeHas(currentMode(), 'c') && !still

  return (
    <div
      ref={rootRef}
      className='jojo-dock'
      data-presence={presence}
      data-open={open ? '' : undefined}
      data-chat={chatting ? (talked ? 'talking' : 'ready') : undefined}
      inert={presence === 'hidden' ? true : undefined}
    >
      <button
        type='button'
        className='jojo-dock-tab'
        aria-label={t.back}
        onClick={onRestore}
        tabIndex={presence === 'tucked' ? 0 : -1}
        aria-hidden={presence === 'tucked' ? undefined : true}
      >
        <span className='jojo-dock-tab-dot' aria-hidden='true' />
      </button>

      <button
        ref={toggleRef}
        type='button'
        className='jojo-dock-toggle jojo-poke-target'
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? t.close : t.open}
        onPointerDown={grabSelection}
        onClick={toggle}
        onPointerEnter={prefetch}
        onFocus={prefetch}
        tabIndex={presence === 'tucked' ? -1 : 0}
      >
        <LazyJojo
          staticSvg={staticSvg}
          live={live || realStatus !== 'idle'}
          emotion={emotion}
          status={status}
          motion={still ? 'static' : 'transitions'}
          size={44}
          framing='tight'
          decorative
          idPrefix='dock-'
        />
      </button>

      <section
        id={panelId}
        className='jojo-dock-panel'
        aria-label='Jojo'
        inert={open ? undefined : true}
        aria-hidden={open ? undefined : true}
      >
        <header className='jojo-dock-head'>
          <div>
            <p className='jojo-dock-name'>Jojo</p>
            {!talked && <p className='jojo-dock-tagline'>{t.tagline}</p>}
          </div>
          {talked && (
            <button type='button' className='jojo-dock-new' onClick={() => adapter.clear?.()}>
              {t.newChat}
            </button>
          )}
          <button
            type='button'
            className='jojo-dock-icon'
            aria-label={t.close}
            onClick={() => closePanel(true)}
          >
            <svg viewBox='0 0 24 24' width='16' height='16' aria-hidden='true'>
              <path
                d='M18 6 6 18M6 6l12 12'
                stroke='currentColor'
                strokeWidth='2.2'
                strokeLinecap='round'
                fill='none'
              />
            </svg>
          </button>
        </header>

        {!talked && (
          <nav ref={navRef} className='jojo-dock-nav' aria-label={t.nav}>
            {home && (
              <button type='button' onClick={onGuide}>
                <span>{t.guide}</span>
              </button>
            )}
            {links.latest && (
              <a href={links.latest.href}>
                <span>{t.latest}</span>
                <small>{links.latest.title}</small>
              </a>
            )}
            {links.pool.length > 1 && (
              <button type='button' onClick={onRandom}>
                <span>{t.random}</span>
              </button>
            )}
            <a href={`${links.about}#jojo`}>
              <span>{t.who}</span>
            </a>
            {canReplay && (
              <button type='button' onClick={onReplay}>
                <span>{t.replay}</span>
              </button>
            )}
          </nav>
        )}

        {chatting ? (
          <ChatView
            lang={lang}
            adapter={adapter}
            state={chat}
            selection={selection}
            onClearSelection={() => setSelection('')}
            onComposing={setComposing}
          />
        ) : (
          <div className='jojo-dock-chat' data-phase={chat.phase}>
            <p className='jojo-dock-chat-line'>
              <span className='jojo-dock-chat-dot' aria-hidden='true' />
              <span>
                {t.chatTitle} · {t.chatState}
              </span>
            </p>
            <p className='jojo-dock-chat-note'>{t.chatNote}</p>
          </div>
        )}

        {previewStatus && <p className='jojo-dock-preview'>{t.preview}</p>}

        {!talked && (
          <footer className='jojo-dock-foot'>
            <button type='button' onClick={onPoke}>
              {t.poke}
            </button>
            <button type='button' onClick={onTuck}>
              {t.tuck}
            </button>
          </footer>
        )}
      </section>
      {guide && (
        <JojoGuide
          lang={lang}
          stops={guide.stops}
          from={guide.from}
          staticSvg={staticSvg}
          still={!!still}
          onHandoff={onGuideHandoff}
          onDone={onGuideDone}
        />
      )}
    </div>
  )
}
