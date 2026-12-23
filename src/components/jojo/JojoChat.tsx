import { LIMITS } from '@/lib/chat/protocol'
import { trackOnce } from '@/lib/jojo/analytics'
import type { ChatAdapter, ChatState, ChatStep } from '@/lib/jojo/chat/types'
import { useEffect, useRef, useState } from 'react'

import ChatMarkdown from './ChatMarkdown'

const COPY = {
  zh: {
    log: '和 Jojo 的对话',
    placeholder: '问点什么…',
    input: '问 Jojo',
    send: '发送',
    stop: '停下',
    thinking: '想一想',
    search: '在找',
    read: '在读',
    looked: (n: number) => `查了 ${n} 处`,
    partial: '没说完',
    quote: '选中的文字',
    unquote: '不带这段文字',
    disclaimer: 'AI 回答，可能有误。问题会发给 DeepSeek 处理。',
    errors: {
      rate_limited: '今天问得有点多了，明天再来找我吧。',
      unreachable: '没连上，等一下再试试。',
      failed: '这次没答上来，再问一次试试。'
    },
    retry: '重试',
    article: ['总结这篇文章', '这篇最值得记住的是什么？', '接下来读什么？'],
    general: ['最近写了什么？', '想入门 Agent，从哪篇开始？', '怎么找 Joye 咨询？']
  },
  en: {
    log: 'Conversation with Jojo',
    placeholder: 'Ask something…',
    input: 'Ask Jojo',
    send: 'Send',
    stop: 'Stop',
    thinking: 'Thinking',
    search: 'Looking for',
    read: 'Reading',
    looked: (n: number) => `${n} ${n === 1 ? 'lookup' : 'lookups'}`,
    partial: 'cut short',
    quote: 'Selected text',
    unquote: 'Leave this text out',
    disclaimer: 'AI answers can be wrong. Questions are processed by DeepSeek.',
    errors: {
      rate_limited: "That's all for today. Come back tomorrow!",
      unreachable: "Couldn't connect. Try again in a moment.",
      failed: "I couldn't answer that one. Try asking again."
    },
    retry: 'Retry',
    article: ['Summarize this article', "What's the key takeaway?", 'What should I read next?'],
    general: ["What's new here?", 'Where do I start with agents?', 'How can I reach Joye?']
  }
} as const

interface Props {
  lang: 'zh' | 'en'
  adapter: ChatAdapter
  state: ChatState
  /** text that was selected on the page when the panel opened */
  selection: string
  onClearSelection: () => void
  /** the visitor is typing here (keeps the dock up over a soft keyboard) */
  onComposing: (on: boolean) => void
}

const isArticle = () => /^(\/en)?\/(blog|notes|thoughts|lab)\/.+/.test(location.pathname)

/** The conversation: messages, what Jojo is looking up, and the composer. */
export default function JojoChat({
  lang,
  adapter,
  state,
  selection,
  onClearSelection,
  onComposing
}: Props) {
  const t = COPY[lang]
  const [draft, setDraft] = useState('')
  const logRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  // keep up with the answer unless the visitor scrolled away
  const follow = useRef(true)
  const settled = useRef(0)
  const busy = state.phase === 'working'
  const { messages, notice } = state

  useEffect(() => {
    const el = logRef.current
    if (!el || !follow.current) return
    // stop once the question is at the top: a long answer is read from its start
    const questions = el.querySelectorAll<HTMLElement>('.jojo-chat-q')
    const last = questions[questions.length - 1]
    const top = last
      ? last.getBoundingClientRect().top - el.getBoundingClientRect().top + el.scrollTop
      : Infinity
    el.scrollTop = Math.min(top, el.scrollHeight - el.clientHeight)
    settled.current = el.scrollTop
  }, [messages, notice])
  useEffect(() => {
    if (state.phase === 'success' || state.phase === 'error')
      trackOnce('jojo_chat', {
        surface: 'jojo_dock',
        action: state.phase === 'success' ? 'answered' : 'failed'
      })
  }, [state.phase])

  const ask = (text: string) => {
    if (!text.trim() || busy) return
    follow.current = true
    trackOnce('jojo_chat', { surface: 'jojo_dock', action: 'ask' })
    void adapter.send?.(text, {
      lang,
      page: location.pathname,
      selection: selection || undefined
    })
    onClearSelection()
  }
  const submit = () => {
    ask(draft)
    setDraft('')
    if (inputRef.current) inputRef.current.style.height = ''
  }
  const retry = () => {
    const last = messages.filter((m) => m.role === 'visitor').at(-1)
    if (last) ask(last.text)
  }

  const step = (s: ChatStep | undefined) =>
    s ? `${s.tool === 'search' ? t.search : t.read} ${s.label}` : t.thinking

  return (
    <div className='jojo-chat'>
      {messages.length > 0 && (
        <div
          ref={logRef}
          className='jojo-chat-log'
          role='log'
          aria-label={t.log}
          aria-busy={busy}
          tabIndex={0}
          onScroll={(e) => {
            if (Math.abs(e.currentTarget.scrollTop - settled.current) > 24) follow.current = false
          }}
        >
          {messages.map((m, i) => {
            const writing = busy && i === messages.length - 1
            return m.role === 'visitor' ? (
              <p key={i} className='jojo-chat-q'>
                {m.text}
              </p>
            ) : (
              <div key={i} className='jojo-chat-a'>
                {writing && !m.text ? (
                  <p className='jojo-chat-step'>
                    <span>{step(m.steps?.at(-1))}</span>
                  </p>
                ) : (
                  <ChatMarkdown text={m.text} />
                )}
                {!writing && (m.partial || !!m.steps?.length) && (
                  <p className='jojo-chat-meta'>
                    {[m.steps?.length ? t.looked(m.steps.length) : '', m.partial ? t.partial : '']
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                )}
              </div>
            )
          })}
          {state.phase === 'error' && notice && (
            <p className='jojo-chat-error' role='alert'>
              {t.errors[notice]}
              {notice !== 'rate_limited' && (
                <button type='button' onClick={retry}>
                  {t.retry}
                </button>
              )}
            </p>
          )}
        </div>
      )}

      {messages.length === 0 && (
        <div className='jojo-chat-ideas'>
          {(isArticle() ? t.article : t.general).map((q) => (
            <button key={q} type='button' onClick={() => ask(q)}>
              {q}
            </button>
          ))}
        </div>
      )}

      <form
        className='jojo-chat-form'
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        {selection && (
          <div className='jojo-chat-quote'>
            <span>
              {t.quote}：{selection}
            </span>
            <button type='button' aria-label={t.unquote} onClick={onClearSelection}>
              ×
            </button>
          </div>
        )}
        <div className='jojo-chat-box'>
          <textarea
            ref={inputRef}
            rows={1}
            value={draft}
            maxLength={LIMITS.question}
            placeholder={t.placeholder}
            aria-label={t.input}
            enterKeyHint='send'
            onChange={(e) => {
              setDraft(e.target.value)
              e.target.style.height = 'auto'
              e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`
            }}
            onFocus={() => onComposing(true)}
            onBlur={() => onComposing(false)}
            onKeyDown={(e) => {
              // Enter also confirms an IME candidate: that must not send
              if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing || e.keyCode === 229)
                return
              e.preventDefault()
              submit()
            }}
          />
          {busy ? (
            <button
              type='button'
              className='jojo-chat-go'
              aria-label={t.stop}
              onClick={() => adapter.stop?.()}
            >
              <svg viewBox='0 0 24 24' width='16' height='16' aria-hidden='true'>
                <rect x='6' y='6' width='12' height='12' rx='2' fill='currentColor' />
              </svg>
            </button>
          ) : (
            <button
              type='submit'
              className='jojo-chat-go'
              aria-label={t.send}
              disabled={!draft.trim()}
            >
              <svg viewBox='0 0 24 24' width='16' height='16' aria-hidden='true'>
                <path
                  d='M12 19V5M6 11l6-6 6 6'
                  stroke='currentColor'
                  strokeWidth='2.2'
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  fill='none'
                />
              </svg>
            </button>
          )}
        </div>
        <p className='jojo-chat-fine'>{t.disclaimer}</p>
      </form>
    </div>
  )
}
