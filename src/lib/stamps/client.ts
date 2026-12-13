/** Browser side of /links: the year of stamps, the map, the dialogs and the application form. */
import { mountApply } from './apply'
import { CARD_SIZE, createCards } from './cards'
import { at, esc, INK_DIM, INK_TEXT, jit, n1, nf, rng, stampPath, svg, text } from './draw'
import { loadFace, readFace, toPng } from './export'
import { faceSlug, INK, mark } from './marks'
import {
  balloon,
  daysIn,
  dayX,
  drawScene,
  fan,
  kite,
  lantern,
  parasol,
  PER,
  PW,
  SCENES,
  SH,
  SW,
  tulip,
  umbrella,
  unitCount,
  unitDays
} from './scenes'
import { createStamper } from './stamper'
import { neighbours, together } from './story'
import type { DayRow, Face, Friend, StampsData } from './types'
import { LINE, placeName, worldMap } from './world'

const SITE = 'https://www.joyehuang.me'
const BOLD = 'font-weight="700"'
const INK_FILL = `fill="${INK_TEXT}"`
/** Space between two stamps of the year. */
const GAP = 14
const isDark = () => document.documentElement.classList.contains('dark')
/** Today where the reader is, as an ISO date. */
const localDay = () => {
  const now = new Date()
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10)
}
const mon = (m: string) => +m.slice(5, 7)
const zhDate = (iso: string) => {
  const [y, m, d] = iso.split('-')
  return `${y} 年 ${+m} 月 ${+d} 日`
}

const toast = (message: string) =>
  document.dispatchEvent(new CustomEvent('toast', { detail: { message } }))

export function mountStamps(root: HTMLElement, data: StampsData) {
  const { stats, posts, friends } = data
  const writing = [...posts, ...data.notes].sort((a, b) => a.date.localeCompare(b.date))
  const $ = <T extends Element = HTMLElement>(name: string) =>
    root.querySelector<T>(`[data-st="${name}"]`)!
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  const cards = createCards(data)
  const stamper = createStamper()
  let dark = isDark()
  const byDay: Record<string, DayRow> = Object.fromEntries(stats.days.map((d) => [d[0], d]))
  const lastDay = stats.days[stats.days.length - 1][0]
  const sheetEl = $('sheet')
  const mapEl = $('map')
  const dialog = $<HTMLDialogElement>('dialog')
  const cardEl = $('card')
  const sideEl = $('side')
  const guestsEl = $('guests')
  const tip = $('tip')
  // the article column is animated and clipped, which would trap a fixed tooltip
  document.body.append(tip)

  const drawn = Object.keys(SCENES).filter((k) => k !== 'solo')
  const drafts = ['2025-07', '2025-08', '2025-09', '2025-10', '2025-11', '2025-12']
  const friendsIn = (m: string) => friends.filter((f) => f.since.startsWith(m))
  const postsIn = (m: string) => posts.filter((p) => p.date.startsWith(m))
  const picture = (m: string) => drawScene(m, unitDays(stats, m), { night: dark })
  const noStats = (m: string) => {
    const n = postsIn(m).length
    return `${stats.commits[m] ?? 0} 次提交${n ? `，${n} 篇文章` : ''}`
  }

  /* ---------- the year sheet ---------- */
  const postmark = (f: Friend, x: number, y: number, z: number, rot: number) =>
    `<g class="hit mk" data-f="${f.i}" style="--ink:${INK[f.ink]}" tabindex="0" role="button" aria-label="${esc(f.name)}，${zhDate(f.since)}，打开分享卡"><g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(rot)}) scale(${z})"><g class="ink">${mark(f)}</g></g></g>`

  // Up to seven postmarks share the caption strip; a busier month takes a second row.
  const marksOn = (m: string) => {
    const list = friendsIn(m)
    const n = list.length
    const two = n > 7
    const per = two ? Math.ceil(n / 2) : n
    const z = two ? 0.7 : n > 4 ? 0.66 : 0.86
    const step = two ? 47 : n > 4 ? 39 : 57
    return list
      .map((f, j) => {
        const row = Math.floor(j / per)
        const inRow = two && row ? n - per : per
        const x = SW - 18 - 33 * z - (inRow - 1 - (j % per)) * step
        return postmark(
          f,
          x,
          (two ? (row ? 262 : 217) : 251) + jit(f.i + 30, 1.5),
          z,
          jit(f.i + 7, 16)
        )
      })
      .join('')
  }

  // Below about 300px a stamp drops its caption (the tooltip has it) and grows the month.
  let compact = false
  const stamp = (m: string) => {
    const counted = stats.months[m]
    const caption =
      counted && !compact
        ? `${nf(unitCount(stats, m))} ${SCENES[m].word}${lastDay.startsWith(m) ? `，到 ${+lastDay.slice(8)} 日` : ''}`
        : ''
    return `<path class="paper" d="${stampPath(SW, SH)}"/><g transform="translate(14 14)">${picture(m)}</g>${text(15, compact ? 264 : 256, compact ? 30 : 25, `${mon(m)} 月`, `${BOLD} ${INK_FILL}`)}${text(15, 277, 14, caption, `fill="${INK_DIM}"`)}${marksOn(m)}`
  }

  const draft = (m: string) => {
    const trees = postsIn(m)
      .map((p) => {
        const x = 18 + ((+p.date.slice(8) - 1) / (daysIn(m) - 1)) * 136
        return `<path d="M${n1(x)} 86v-5M${n1(x - 6)} 81h12l-6-9ZM${n1(x - 5)} 75h10l-5-8Z"/>`
      })
      .join('')
    return `<path class="paper" d="${stampPath(174, 108)}"/><path class="ground" d="M16 86H158"/><g class="trees">${trees}</g>${text(17, 36, 18, `${mon(m)} 月`, `${BOLD} fill="${INK_DIM}"`)}`
  }

  let cols = 0
  let revealed = false
  const drawSheet = (force = false) => {
    const c = sheetEl.clientWidth < 520 ? 2 : 3
    if (c === cols && !force) return
    cols = c
    compact = sheetEl.clientWidth < c * 300
    const rows = Math.ceil(drawn.length / c)
    const w = c * SW + (c - 1) * GAP
    const perRow = c === 2 ? 3 : 6
    const k = (w - (perRow - 1) * GAP) / perRow / 174
    const top = rows * (SH + GAP) + 46
    const h = top + Math.ceil(drafts.length / perRow) * (108 * k + GAP) - GAP
    const months = drawn.map((m, i) => {
      const counted = stats.months[m]
      const place = `transform="translate(${(i % c) * (SW + GAP)} ${Math.floor(i / c) * (SH + GAP)})"`
      const title = `${m.slice(0, 4)} 年 ${mon(m)} 月`
      // a month without analytics has nothing to open, only a tooltip
      return counted
        ? `<g class="hit month" data-m="${m}" tabindex="0" role="button" aria-label="${title}，${nf(counted[0])} 位访客，看细节" ${place}>${stamp(m)}</g>`
        : `<g class="month" data-draft="${m}" tabindex="0" role="img" aria-label="${title}，还没装统计，${noStats(m)}" ${place}>${stamp(m)}</g>`
    })
    const early = drafts.map((m, i) => {
      const x = (i % perRow) * (174 * k + GAP)
      const y = top + Math.floor(i / perRow) * (108 * k + GAP)
      const marks = friendsIn(m).map((f) => postmark(f, 134, 58, 0.84, -10))
      return `<g class="draft" data-draft="${m}" tabindex="0" role="img" aria-label="2025 年 ${mon(m)} 月，还没装统计，${noStats(m)}" transform="translate(${n1(x)} ${n1(y)}) scale(${k.toFixed(3)})">${draft(m)}${marks.join('')}</g>`
    })
    sheetEl.innerHTML = svg(
      w,
      h,
      `${months.join('')}${text(2, top - 16, compact ? 26 : 20, '2025', `${BOLD} fill="${INK_TEXT}"`)}${early.join('')}`
    )
    if (revealed || still.matches) return
    revealed = true
    const pictures = [...sheetEl.querySelectorAll('.month')]
    pictures.forEach((g) => g.classList.add('pre'))
    const seen = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue
          seen.unobserve(e.target)
          e.target.classList.replace('pre', 'grow')
          setTimeout(() => e.target.classList.remove('grow'), 3200)
        }
      },
      { threshold: 0.2 }
    )
    pictures.forEach((g) => seen.observe(g))
  }

  /* ---------- pictures that move ---------- */
  // Moving starts and ends on the drawing itself: a picture that is left finishes the
  // round each part is in, so nothing jumps and no visitor stays missing.
  const rounds = new WeakMap<Element, Animation[]>()
  const play = (g: Element) => {
    if (still.matches) return
    const known = rounds.get(g)
    if (!known) {
      g.classList.add('moving')
      const all = g.getAnimations({ subtree: true })
      rounds.set(
        g,
        all.filter((a) => a instanceof CSSAnimation && a.animationName.startsWith('mv-'))
      )
      return
    }
    for (const a of known) {
      if (a.playState === 'finished') a.play()
      a.effect?.updateTiming({ iterations: Infinity })
    }
  }
  const settle = (g: Element) => {
    // a picture in a closed dialog has nothing left to finish
    const parts = rounds.get(g)?.filter((a) => a.playState !== 'idle')
    if (!parts) return
    for (const a of parts) {
      const round = a.effect?.getComputedTiming().currentIteration
      a.effect?.updateTiming({ iterations: round == null ? 0 : round + 1 })
    }
    void Promise.allSettled(parts.map((a) => a.finished)).then(() => {
      if (parts.some((a) => a.playState === 'running')) return
      rounds.delete(g)
      g.classList.remove('moving')
    })
  }
  let lively: Element | null = null
  const enliven = (g: Element | null) => {
    if (g === lively) return
    if (lively) settle(lively)
    lively = g
    if (g) play(g)
  }
  const PICTURE = '.month, .draft, .st-picture'

  /* ---------- the map ---------- */
  let mapWide: boolean | null = null
  const drawMap = () => {
    const wide = mapEl.clientWidth >= 520
    if (mapWide === wide) return
    mapWide = wide
    const W = wide ? 860 : 520
    const map = worldMap(W, W / mapEl.clientWidth, stats.countries)
    mapEl.innerHTML = svg(
      map.w,
      map.h,
      map.svg,
      'role="img" aria-label="世界地图：亮着的点都有人来过，线都通向墨尔本"'
    )
  }
  // lines draw themselves once; the small lights only travel while the map is on screen
  if (!still.matches) {
    mapEl.classList.add('pre')
    new IntersectionObserver(
      ([e]) => {
        mapEl.classList.toggle('live', e.isIntersecting)
        if (e.isIntersecting) mapEl.classList.add('go')
      },
      { threshold: 0.3 }
    ).observe(mapEl)
  }
  const focusPlace = (code: string | null) => {
    mapEl.classList.toggle('focus', !!code)
    mapEl
      .querySelectorAll<SVGElement>('[data-c]')
      .forEach((g) => g.classList.toggle('on', g.dataset.c === code))
  }

  /* ---------- friend card ---------- */
  let current = friends[friends.length - 1]
  let tall = true
  const faces: { friend: Face | null; joye: Face | null } = { friend: null, joye: null }
  const show = (kind: string) => {
    dialog.dataset.kind = kind
    if (!dialog.open) dialog.showModal()
    dialog.scrollTop = 0
  }
  const drawCard = () => {
    cardEl.innerHTML = cards.cardSvg(current, tall, { dark, ...faces })
    dialog.dataset.shape = tall ? 'tall' : 'wide'
    sideEl
      .querySelectorAll<HTMLElement>('[data-tall]')
      .forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.tall === '1') === tall)))
    // ready before anyone asks: copying has to start inside the click
    png = undefined
    setTimeout(() => dialog.open && dialog.dataset.kind === 'friend' && void cardPng(), 700)
  }
  // a phone hands the picture straight to the app; a desktop browser cannot attach it
  const canSend = () =>
    matchMedia('(pointer: coarse)').matches &&
    !!navigator.canShare?.({ files: [new File([''], 'a.png', { type: 'image/png' })] })
  const openFriend = async (f: Friend, stampIt = true) => {
    current = f
    ;[faces.friend, faces.joye] = await Promise.all([
      f.trial ? readFace(f.avatar ?? '') : loadFace(faceSlug(f.host)),
      loadFace('joye')
    ])
    if (current !== f) return
    const unread = f.trial && f.avatar && !faces.friend
    const about = unread
      ? '你的头像暂时读不到，先用邮戳上的图案代替，申请通过后会换上。'
      : cards.legend(f)
    sideEl.innerHTML = `<div class="st-foot"><div class="st-line"><p>${esc(together(f, writing))}</p><p>${esc(about)}</p></div><p class="st-msg" data-st="msg" role="status"></p>${f.trial ? '' : `<a class="st-visit" href="${esc(f.url)}" target="_blank" rel="noopener noreferrer">去 ta 的站点</a>`}</div><div class="st-bar"><div class="st-seg" role="group" aria-label="卡片比例"><button type="button" data-tall="1">竖版</button><button type="button" data-tall="0">横版</button></div><div class="st-acts"><button type="button" class="st-btn st-btn-main" data-act="image">复制图片</button><button type="button" class="st-btn" data-act="send">${canSend() ? '分享' : '分享到 X'}</button><button type="button" class="st-btn st-btn-icon" data-act="save" aria-label="保存图片" title="保存图片"><svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3v9M6 8.500 10 12.500 14 8.500M4 16.500H16"/></svg></button></div></div>`
    guestsEl.innerHTML = ''
    dialog.setAttribute('aria-label', `${f.name}的分享卡`)
    $('count').textContent = f.trial ? '试盖' : `第 ${f.i + 1} 位朋友，${neighbours(f, localDay())}`
    drawCard()
    show('friend')
    if (!f.trial) history.replaceState(null, '', `#${encodeURIComponent(f.host)}`)
    if (!stampIt || still.matches) return
    const g = cardEl.querySelector('.pm')
    g?.classList.add('wait')
    setTimeout(() => g?.isConnected && stamper.press(g, cardEl), 260)
  }
  let quiet = 0
  /** Takes the place of the line under the card for a moment. */
  const say = (message: string) => {
    const msg = sideEl.querySelector('[data-st="msg"]')
    if (msg) msg.textContent = message
    clearTimeout(quiet)
    if (message) quiet = window.setTimeout(() => say(''), 8000)
  }

  let png: Promise<Blob> | undefined
  const cardPng = () =>
    (png ??= toPng(
      (font) => cards.cardSvg(current, tall, { dark, ...faces, font }),
      CARD_SIZE[tall ? 'tall' : 'wide']
    ))
  const copyImage = () => navigator.clipboard.write([new ClipboardItem({ 'image/png': cardPng() })])
  const words = () =>
    current.trial
      ? `${current.name} × Joye Blog，友链申请中\n${SITE}/links`
      : `${current.name} × Joye Blog，我们互换了友链\n${current.url}\n${SITE}/links#${encodeURIComponent(current.host)}`
  const copy = async () => {
    try {
      await copyImage()
      say('图片已复制')
    } catch {
      png = undefined
      say('这个浏览器不让复制图片，可以点右边的保存')
    }
  }
  const send = async () => {
    if (canSend()) {
      try {
        const file = new File([await cardPng()], 'friend-link.png', { type: 'image/png' })
        await navigator.share({ files: [file], text: words() })
      } catch (e) {
        if (!(e instanceof DOMException && e.name === 'AbortError'))
          say('没能打开分享，可以先保存图片')
      }
      return
    }
    let copied = true
    try {
      await copyImage()
    } catch {
      copied = false
      png = undefined
    }
    say(copied ? '图片已复制，到 X 的输入框里粘贴就行' : '图片没复制上，请先保存，再到 X 里添加')
    const tab = window.open(
      `https://x.com/intent/post?text=${encodeURIComponent(words())}`,
      '_blank'
    )
    if (tab) tab.opener = null
    else say('浏览器拦住了新窗口，请允许弹出窗口后再点一次')
  }
  const save = async () => {
    try {
      say('正在生成图片')
      const href = URL.createObjectURL(await cardPng())
      Object.assign(document.createElement('a'), {
        href,
        download: `joyeblog-x-${faceSlug(current.host)}.png`
      }).click()
      setTimeout(() => URL.revokeObjectURL(href), 10_000)
      say('图片已保存')
    } catch {
      png = undefined
      say('图片没存成，可以直接截图')
    }
  }

  /* ---------- month detail ---------- */
  let month = ''
  const compare = (m: string) => {
    const i = drawn.indexOf(m)
    const prev = drawn[i - 1]
    const now = stats.months[m]?.[0]
    const before = stats.months[prev]?.[0]
    if (lastDay.startsWith(m)) return `才到 ${+lastDay.slice(8)} 日，还在长`
    // February only has half a month of data, so it is no yardstick
    if (!now || !before || stats.days[0][0].startsWith(prev)) return ''
    const k = now / before
    const p = `${mon(prev)} 月`
    if (k >= 1.95) return `访客是 ${p}的 ${k.toFixed(1)} 倍`
    if (k >= 1.05) return `访客比 ${p}多 ${Math.round((k - 1) * 100)}%`
    if (k <= 0.95) return `访客比 ${p}少 ${Math.round((1 - k) * 100)}%`
    return `访客和 ${p}差不多`
  }
  // Same x axis as the picture above it, so a bar sits under the things it counts.
  const strip = (m: string) => {
    const nd = daysIn(m)
    const rows = stats.days.filter((d) => d[0].startsWith(m))
    const max = Math.max(...rows.map((d) => d[1]), 1)
    const bar = Math.min(6.4, ((PW - 28) / nd) * 0.68)
    const base = 36
    let o = `<path d="M9 ${base + 0.5}H${PW - 9}" stroke="hsl(var(--border))"/>`
    for (let n = 1; n <= nd; n++) {
      const iso = `${m}-${String(n).padStart(2, '0')}`
      const x = dayX(n, nd)
      const row = byDay[iso]
      const h = row ? Math.max(1.2, (row[1] / max) * 32) : 0
      if (row)
        o += `<rect class="bar" data-n="${n}" x="${n1(x - bar / 2)}" y="${n1(base - h)}" width="${n1(bar)}" height="${n1(h)}" rx="1.200"/>`
      if (posts.some((p) => p.date === iso))
        o += `<circle cx="${n1(x)}" cy="${base + 6}" r="2.200" fill="#fe6a4a"/>`
    }
    return svg(
      PW,
      54,
      `${o}${text(dayX(1, nd), 52, 9, '1 日', 'class="tick" text-anchor="middle"')}${text(dayX(nd, nd), 52, 9, `${nd} 日`, 'class="tick" text-anchor="middle"')}`,
      'class="st-strip" aria-hidden="true"'
    )
  }
  const peakLine = (m: string) => {
    const rows = stats.days.filter((d) => d[0].startsWith(m))
    if (!rows.length) return ''
    const top = rows.reduce((a, b) => (b[1] > a[1] ? b : a))
    return `最热闹的是 ${+top[0].slice(8)} 日，${nf(top[1])} 位访客`
  }
  const openMonth = (m: string) => {
    month = m
    const counted = stats.months[m]
    const came = friendsIn(m)
    const wrote = postsIn(m)
    const top = stats.top[m]
    const { word } = SCENES[m]
    cardEl.innerHTML = `<div class="st-picture">${svg(PW, 212, picture(m))}</div>${strip(m)}<p class="st-day" data-st="day" aria-live="polite">${peakLine(m)}</p>`
    const topPost = top && posts.find((p) => p.title === top[0])
    const share = top ? top[1] / counted[1] : 0
    const reads = top
      ? `<section><h3>读得最多</h3><${topPost ? `a href="${esc(topPost.href)}"` : 'div'} class="st-top"><span class="st-top-title">${esc(top[0])}</span><span class="st-meter" aria-hidden="true"><i style="width:${n1(share * 100)}%"></i></span><span class="st-top-meta">${nf(top[1])} 次浏览，占这个月的 ${Math.round(share * 100)}%</span></${topPost ? 'a' : 'div'}></section>`
      : ''
    const written = wrote.length
      ? `<section><h3 class="st-dot">新文章</h3><ol class="st-posts">${wrote.map((p) => `<li><time datetime="${p.date}">${+p.date.slice(8)} 日</time><a href="${esc(p.href)}">${esc(p.title)}</a></li>`).join('')}</ol></section>`
      : ''
    const guests = came.length
      ? `<section><h3>来了 ${came.length} 位朋友</h3><ul class="st-guests">${came.map((f) => `<li><button type="button" data-f="${f.i}">${svg(72, 72, `<g transform="translate(36 36) rotate(${n1(jit(f.i + 7, 10))})">${mark(f)}</g>`, 'aria-hidden="true"')}<span>${esc(f.name)}</span></button></li>`).join('')}</ul></section>`
      : ''
    const note = compare(m)
    sideEl.innerHTML = `<p class="st-eyebrow">${m.slice(0, 4)} 年</p><h2>${mon(m)} 月</h2><p class="st-lead">画里有 ${nf(unitCount(stats, m))} ${word}，每${word[0]}是 ${PER} 位访客。</p><dl class="st-nums"><div><dt>访客</dt><dd>${nf(counted[0])}</dd></div><div><dt>浏览</dt><dd>${nf(counted[1])}</dd></div></dl>${note ? `<p class="st-delta">${note}</p>` : ''}${reads}${written}`
    guestsEl.innerHTML = guests
    dialog.setAttribute('aria-label', `${mon(m)} 月的邮票`)
    $('count').textContent = ''
    show('month')
    // a finger cannot hover, so there the opened picture moves by itself
    if (matchMedia('(hover: none)').matches) play(cardEl.querySelector('.st-picture')!)
  }
  // Point at the picture or the bars: that day's visitors stay lit, the rest step back.
  const pickDay = (e: PointerEvent | MouseEvent) => {
    if (!dialog.open || dialog.dataset.kind !== 'month' || !stats.months[month]) return
    const art = cardEl.querySelector('.st-picture')
    const bars = cardEl.querySelector('.st-strip')
    const line = cardEl.querySelector('[data-st="day"]')
    if (!art || !bars || !line) return
    const a = art.getBoundingClientRect()
    const b = bars.getBoundingClientRect()
    const inside =
      e.clientX > a.left && e.clientX < a.right && e.clientY > a.top && e.clientY < b.bottom
    cardEl.classList.toggle('focus', inside)
    if (!inside) {
      if (line.textContent !== peakLine(month)) line.textContent = peakLine(month)
      return
    }
    const nd = daysIn(month)
    const x = ((e.clientX - a.left) / a.width) * PW
    const exact = (e.target as Element).closest<SVGElement>('.d')?.dataset.n
    const n = +(exact ?? Math.max(1, Math.min(nd, Math.round(((x - 14) / (PW - 28)) * nd + 0.5))))
    cardEl
      .querySelectorAll<SVGElement>('[data-n]')
      .forEach((g) => g.classList.toggle('on', +(g.dataset.n ?? 0) === n))
    const iso = `${month}-${String(n).padStart(2, '0')}`
    const row = byDay[iso]
    const wrote = posts.filter((p) => p.date === iso)
    const came = friends.filter((f) => f.since === iso)
    line.textContent =
      `${n} 日，` +
      (row ? `${nf(row[1])} 位访客` : iso > lastDay ? '还没到' : '还没装统计') +
      (wrote.length ? `，发了《${wrote[0].title}》` : '') +
      (came.length ? `，${came.map((f) => f.name).join('、')} 来了` : '')
  }

  /* ---------- tooltip ---------- */
  const tipText = (g: HTMLElement | SVGElement): [string, string] | null => {
    const { f, who, draft: d, m, c } = g.dataset
    if (who) {
      const { name, label, intro, host } = friends[+who]
      return [label ? `${label}（${name}）` : name, intro || host]
    }
    if (f) return [friends[+f].name, `${zhDate(friends[+f].since)}来的，看分享卡`]
    if (d) return ['还没装统计', noStats(d)]
    if (m) {
      const { word } = SCENES[m]
      return [
        `${nf(stats.months[m][0])} 位访客`,
        `${nf(unitCount(stats, m))} ${word}，每${word[0]} ${PER} 位`
      ]
    }
    if (c) {
      const row = stats.countries.find((x) => x[0] === c)
      if (!row) return null
      const n = Math.round(row[1] / LINE)
      return [placeName(c), `${nf(row[1])} 位访客` + (n ? `，${n} 条线` : '，还凑不满一条线')]
    }
    return null
  }
  const hideTip = () => {
    tip.classList.remove('on')
    focusPlace(null)
  }
  const tell = (target: EventTarget | null, x: number, y: number) => {
    const g =
      target instanceof Element
        ? target.closest<SVGElement>('[data-f],[data-who],[data-draft],[data-m],[data-c]')
        : null
    const words = g && root.contains(g) && !dialog.open ? tipText(g) : null
    if (!g || !words) return hideTip()
    focusPlace(g.dataset.c ?? null)
    tip.innerHTML = `<b>${esc(words[0])}</b>${esc(words[1])}`
    tip.classList.add('on')
    const r = tip.getBoundingClientRect()
    tip.style.left = `${Math.max(8, Math.min(innerWidth - r.width - 8, x + 14))}px`
    tip.style.top = `${y + r.height + 26 > innerHeight ? y - r.height - 12 : y + 16}px`
  }

  const copyText = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value)
      toast('已复制')
    } catch {
      toast('复制失败，请检查浏览器权限')
    }
  }

  const friendFromHash = () => {
    const host = decodeURIComponent(location.hash.slice(1))
    return friends.find((x) => x.host === host)
  }

  /* ---------- events ---------- */
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'touch') tell(e.target, e.clientX, e.clientY)
    pickDay(e)
  })
  root.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'touch') enliven((e.target as Element).closest(PICTURE))
    const f = (e.target as Element).closest<HTMLElement>('[data-f]')?.dataset.f
    if (f) void loadFace(faceSlug(friends[+f].host))
  })
  root.addEventListener('pointerleave', () => enliven(null))
  addEventListener('scroll', hideTip, { passive: true })
  root.addEventListener('focusin', (e) => {
    if (!(e.target instanceof SVGElement) || !e.target.matches(':focus-visible')) return
    const r = e.target.getBoundingClientRect()
    tell(e.target, r.left, r.bottom - 12)
    enliven(e.target.closest(PICTURE))
  })
  root.addEventListener('focusout', () => {
    hideTip()
    enliven(null)
  })
  root.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return
    if (!(e.target instanceof SVGElement) || !e.target.matches('.hit')) return
    e.preventDefault()
    e.target.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  })
  root.addEventListener('click', (e) => {
    const target = e.target as Element
    const near = (s: string) => target.closest<HTMLElement>(s)
    if (target === dialog || near('[data-act="close"]')) return dialog.close()
    const shape = near('[data-tall]')
    if (shape) {
      const next = shape.dataset.tall === '1'
      if (next === tall) return
      tall = next
      drawCard()
      if (!still.matches)
        cardEl.animate(
          [
            { opacity: 0, filter: 'blur(4px)', transform: 'scale(.97)' },
            { opacity: 1, filter: 'blur(0)', transform: 'none' }
          ],
          { duration: 250, easing: 'ease' }
        )
      return
    }
    if (near('[data-act="save"]')) return void save()
    if (near('[data-act="image"]')) return void copy()
    if (near('[data-act="send"]')) return void send()
    const copied = near('[data-copy]')
    if (copied) return void copyText(copied.dataset.copy ?? '')
    const f = near('[data-f]')
    if (f) {
      hideTip()
      return void openFriend(friends[+(f.dataset.f ?? 0)])
    }
    const m = near('[data-m]')
    if (m?.dataset.m) {
      hideTip()
      return openMonth(m.dataset.m)
    }
    tell(target, e.clientX, e.clientY)
    pickDay(e)
  })
  dialog.addEventListener('close', () => {
    stamper.stop()
    if (friendFromHash()) history.replaceState(null, '', location.pathname + location.search)
  })

  mountApply($<HTMLFormElement>('apply'), {
    stamper,
    still,
    next: friends.length,
    taken: new Set(friends.map((f) => f.motif)),
    today: lastDay,
    openCard: (guest) => void openFriend(guest, false)
  })

  // the pictures have a night edition; everything else follows the theme through CSS
  new MutationObserver(() => {
    if (isDark() === dark) return
    dark = !dark
    drawSheet(true)
    if (!dialog.open) return
    if (dialog.dataset.kind === 'month') openMonth(month)
    else drawCard()
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })

  // the key: one of each thing, in fixed colours
  $('key').innerHTML = (
    [
      [31, 1.5, umbrella(rng(3), '#fe6a4a')],
      [12, 1.05, kite('#2d3272', '#6fb9ec')],
      [31, 1.75, tulip('#e8385c', '#ff6d86')],
      [22, 1.1, balloon('#fe6a4a', '#ffdcc9', '#5b3522')],
      [18, 2.1, parasol(5.6, '#fff', '#fe6a4a')],
      [18, 1.5, lantern('#ff8438')],
      [24, 2, fan(rng(8))]
    ] as [number, number, string][]
  )
    .map(([y, s, body]) => svg(34, 34, at(17, y, s, body), 'width="28" height="28"'))
    .join('')

  addEventListener('resize', () => {
    drawSheet()
    drawMap()
  })
  drawSheet()
  drawMap()

  // /links#their.site opens that friend's card
  const openFromHash = () => {
    const f = friendFromHash()
    if (f) void openFriend(f)
  }
  addEventListener('hashchange', openFromHash)
  openFromHash()
}
