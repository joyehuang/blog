/**
 * The application form on /links. Stamping writes the four lines the friend-link
 * bot reads (scripts/friend-links/data.mjs) into the comment box; nothing is sent
 * until the visitor submits the comment.
 */
import { svg } from './draw'
import { INK, mark, motif } from './marks'
import type { createStamper } from './stamper'
import type { Friend } from './types'

interface Options {
  stamper: ReturnType<typeof createStamper>
  still: MediaQueryList
  /** 0-based number the new friend would get */
  next: number
  today: string
  openCard: (guest: Friend) => void
}

const toast = (message: string) =>
  document.dispatchEvent(new CustomEvent('toast', { detail: { message } }))
const bare = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')
/** People type `ashu.blog`; the bot needs a full address. */
const full = (value: string) => {
  const raw = value.trim()
  if (!raw) return ''
  try {
    const url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`)
    return url.hostname.includes('.') ? url.href : ''
  } catch {
    return ''
  }
}
const oneLine = (value: string) => value.replace(/\s+/g, ' ').trim()

export function mountApply(form: HTMLFormElement, o: Options) {
  const part = (name: string) => form.querySelector<HTMLElement>(`[data-ap="${name}"]`)!
  const input = (name: string) => form.elements.namedItem(name) as HTMLInputElement
  const preview = part('preview')
  const face = part('face')
  const ring = part('mark')
  const caption = part('name')
  let written = ''

  const guest = (): Friend => {
    const url = full(input('link').value)
    return {
      i: o.next,
      name: oneLine(input('name').value) || '你的名字',
      url: url || 'https://example.com/',
      host: url ? bare(url) : 'your.site',
      intro: oneLine(input('desc').value),
      since: o.today,
      note: '',
      motif: null,
      ink: 'blue',
      trial: true,
      avatar: full(input('avatar').value)
    }
  }
  const drawMark = (shown: boolean) => {
    const f = guest()
    ring.classList.toggle('empty', !shown)
    ring.innerHTML = svg(
      72,
      72,
      `<g class="${shown ? '' : 'wait'}" style="--ink:${INK[f.ink]}"><g transform="translate(36 36) rotate(-12)"><g class="ink">${mark(f)}</g></g></g>`,
      'aria-hidden="true"'
    )
  }
  const drawFace = () => {
    const f = guest()
    caption.textContent = f.name
    const avatar = full(input('avatar').value)
    if (face.dataset.src === avatar && avatar) return
    face.dataset.src = avatar
    face.innerHTML = svg(
      72,
      72,
      `<g class="vs" style="--c:${INK[f.ink]}" transform="translate(36 36)">${motif(f, 0.9)}</g>`,
      'aria-hidden="true"'
    )
    if (!avatar) return
    const img = Object.assign(new Image(), { alt: '', src: avatar })
    img.addEventListener('error', () => img.remove())
    face.append(img)
  }

  /** Put the application into Waline's editor. False when there is nowhere to put it. */
  const write = (text: string, f: Friend) => {
    const area = document.querySelector<HTMLTextAreaElement>('#waline textarea')
    if (!area || (area.value.trim() && area.value !== written)) return false
    const set = (el: HTMLInputElement | HTMLTextAreaElement | null, value: string) => {
      if (!el) return
      el.value = value
      el.dispatchEvent(new Event('input', { bubbles: true }))
    }
    set(area, text)
    written = text
    const nick = document.querySelector<HTMLInputElement>('#waline input[name="nick"]')
    const link = document.querySelector<HTMLInputElement>('#waline input[name="link"]')
    if (nick && !nick.value) set(nick, f.name)
    if (link && !link.value) set(link, f.url)
    area.scrollIntoView({ block: 'center', behavior: o.still.matches ? 'auto' : 'smooth' })
    area.focus({ preventScroll: true })
    return true
  }

  // the browser's own bubble explains a bad address
  const check = () => {
    for (const name of ['link', 'avatar']) {
      const el = input(name)
      el.setCustomValidity(el.value.trim() && !full(el.value) ? '请填完整的网址' : '')
    }
  }

  form.addEventListener('input', () => {
    check()
    drawMark(false)
    if (document.activeElement !== input('avatar')) drawFace()
  })
  input('avatar').addEventListener('change', drawFace)
  part('card').addEventListener('click', () => o.openCard(guest()))
  form.addEventListener('submit', async (e) => {
    e.preventDefault()
    const f = guest()
    const text = `Name: ${f.name}\nDesc: ${f.intro}\nLink: ${f.url}\nAvatar: ${full(input('avatar').value)}`
    drawFace()
    if (o.still.matches) drawMark(true)
    else {
      drawMark(false)
      ring.classList.remove('empty')
      preview.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
      await o.stamper.press(ring.querySelector('.wait')!, preview)
    }
    if (write(text, f)) return toast('申请已写进评论框，确认后点提交')
    try {
      await navigator.clipboard.writeText(text)
      toast('申请已复制，粘贴到下面的评论框就行')
    } catch {
      toast('没能写进评论框，请手动填写这四行')
    }
  })
  drawFace()
  drawMark(false)
}
