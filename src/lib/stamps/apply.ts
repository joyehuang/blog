/**
 * The application form on /links. Stamping submits the friend-link card directly
 * to /api/friend-link, which signs and forwards it to the automated backlink
 * verifier and publisher.
 */
import { svg } from './draw'
import { INK, lookFor, mark, motif } from './marks'
import type { createStamper } from './stamper'
import type { Friend } from './types'

interface Options {
  stamper: ReturnType<typeof createStamper>
  still: MediaQueryList
  /** 0-based number the new friend would get */
  next: number
  /** Motifs the friends on the wall already wear */
  taken: ReadonlySet<string | null>
  today: string
  openCard: (guest: Friend) => void
}

interface SubmitResponse {
  ok?: boolean
  status?: string
  message?: string
}

const toast = (message: string) =>
  document.dispatchEvent(new CustomEvent('toast', { detail: { message } }))
const bare = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')
/** People type `ashu.blog`; the backend needs a full public address. */
const full = (value: string) => {
  const raw = value.trim()
  if (!raw) return ''
  try {
    const url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return ''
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
  const why = part('why')
  const hint = why.textContent
  const submitBtn = form.querySelector<HTMLButtonElement>('[data-ap="submit"]')!
  const statusEl = part('status')
  const defaultBtnText = submitBtn.textContent?.trim() || '盖章，寄出邮戳'
  let submitting = false

  const setStatus = (state: 'idle' | 'submitting' | 'success' | 'error', message = '') => {
    if (state === 'idle' || !message) {
      statusEl.hidden = true
      statusEl.textContent = ''
      delete statusEl.dataset.state
      return
    }
    statusEl.hidden = false
    statusEl.dataset.state = state
    statusEl.textContent = message
  }

  const look = () => {
    const url = full(input('link').value)
    const who = {
      name: oneLine(input('name').value),
      intro: oneLine(input('desc').value),
      host: url ? bare(url) : 'your.site'
    }
    return { url, who, ...lookFor(who, o.taken) }
  }
  const guest = (): Friend => {
    const { url, who, motif, ink } = look()
    return {
      i: o.next,
      ...who,
      name: who.name || '你的名字',
      url: url || 'https://example.com/',
      since: o.today,
      note: '',
      motif,
      ink,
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
    const { url, why: reason } = look()
    why.textContent = url || f.motif ? reason : hint
    // the motif sits behind the avatar and shows when that does not load
    face.querySelector('svg')?.remove()
    face.insertAdjacentHTML(
      'afterbegin',
      svg(
        72,
        72,
        `<g class="vs" style="--c:${INK[f.ink]}" transform="translate(36 36)">${motif(f, 0.9)}</g>`,
        'aria-hidden="true"'
      )
    )
    const avatar = f.avatar ?? ''
    if (face.dataset.src === avatar) return
    face.dataset.src = avatar
    face.querySelector('img')?.remove()
    if (!avatar) return
    const img = Object.assign(new Image(), { alt: '', src: avatar })
    img.addEventListener('error', () => img.remove())
    face.append(img)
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
    setStatus('idle')
    if (!submitting) submitBtn.textContent = defaultBtnText
    if (document.activeElement !== input('avatar')) drawFace()
  })
  input('avatar').addEventListener('change', drawFace)
  part('card').addEventListener('click', () => o.openCard(guest()))

  form.addEventListener('submit', async (e) => {
    e.preventDefault()
    if (submitting) return
    check()
    if (!form.reportValidity()) return

    const link = full(input('link').value)
    const avatar = full(input('avatar').value)
    const name = oneLine(input('name').value)
    const desc = oneLine(input('desc').value)
    const website = (form.elements.namedItem('website') as HTMLInputElement | null)?.value || ''

    submitting = true
    submitBtn.disabled = true
    submitBtn.textContent = '正在寄出邮戳…'
    setStatus('submitting', '正在寄出邮戳，请稍候…')

    try {
      drawFace()
      const stampAnim = o.still.matches
        ? Promise.resolve(drawMark(true))
        : (async () => {
            drawMark(false)
            ring.classList.remove('empty')
            preview.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
            await o.stamper.press(ring.querySelector('.wait')!, preview)
          })()

      const request = fetch('/api/friend-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, desc, link, avatar, website })
      })

      const [, res] = await Promise.all([stampAnim, request])
      let data: SubmitResponse = {}
      try {
        data = (await res.json()) as SubmitResponse
      } catch {}

      if (res.ok && data.ok) {
        const msg = data.message || '邮戳已寄出，系统将自动核验贵站友链并在通过后上线。'
        setStatus('success', msg)
        toast(msg)
        submitBtn.textContent = '邮戳已寄出 ✓'
      } else {
        const msg = data.message || '提交未能完成，请检查填写内容后重试。'
        drawMark(false)
        setStatus('error', msg)
        toast(msg)
        submitBtn.textContent = defaultBtnText
      }
    } catch {
      const msg = '网络开小差了，邮戳未能寄出，请稍后重试。'
      drawMark(false)
      setStatus('error', msg)
      toast(msg)
      submitBtn.textContent = defaultBtnText
    } finally {
      submitting = false
      submitBtn.disabled = false
    }
  })

  drawFace()
  drawMark(false)
}
