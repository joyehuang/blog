/** Browser side of the stamps on /links: draws the sheet, the map and the two dialogs. */
import { CARD_SIZE, createCards } from './cards'
import { at, esc, INK_TEXT, jit, n1, nf, perf, rng, svg, text } from './draw'
import { INK, mark, STAMPER } from './marks'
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
import type { DayRow, Friend, StampsData } from './types'
import { placeName, PLANE, worldMap } from './world'

const SITE = 'https://www.joyehuang.me'
const BOLD = 'font-weight="700"'
const INK_FILL = `fill="${INK_TEXT}"`
const pause = (ms: number) => new Promise<void>((done) => setTimeout(done, ms))
const mon = (m: string) => +m.slice(5, 7)
const zhDate = (iso: string) => {
  const [y, m, d] = iso.split('-')
  return `${y} 年 ${+m} 月 ${+d} 日`
}

export function mountStamps(root: HTMLElement, data: StampsData) {
  const { stats, posts } = data
  const friends = [...data.friends]
  const $ = <T extends Element = HTMLElement>(name: string) =>
    root.querySelector<T>(`[data-st="${name}"]`)!
  const still = matchMedia('(prefers-reduced-motion: reduce)')
  const cards = createCards(data)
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
  const picture = (m: string) => drawScene(m, unitDays(stats, m))
  const noStats = (m: string) => {
    const n = postsIn(m).length
    return `${stats.commits[m] ?? 0} 次提交${n ? `，${n} 篇文章` : ''}`
  }

  /* ---------- the year sheet ---------- */
  const postmark = (f: Friend, x: number, y: number, z: number, rot: number) =>
    `<g class="hit mk${f.trial ? ' wait' : ''}" data-f="${f.i}" style="--ink:${INK[f.ink]}" tabindex="0" role="button" aria-label="${esc(f.name)}，${zhDate(f.since)}，打开分享卡"><g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(rot)}) scale(${z})"><g class="ink">${mark(f)}</g></g></g>`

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
    return `<rect width="${SW}" height="${SH}" fill="#fff"/><g transform="translate(14 14)">${picture(m)}</g>${text(15, compact ? 264 : 256, compact ? 30 : 25, `${mon(m)} 月`, `${BOLD} ${INK_FILL}`)}${text(15, 277, 14, caption, 'fill="#565c86"')}${marksOn(m)}`
  }

  const draft = (m: string) => {
    const trees = postsIn(m)
      .map((p) => {
        const x = 18 + ((+p.date.slice(8) - 1) / (daysIn(m) - 1)) * 136
        return `<path d="M${n1(x)} 88v-5M${n1(x - 6)} 83h12l-6-9ZM${n1(x - 5)} 77h10l-5-8Z" fill="#14806a" stroke="#f1f5fa"/>`
      })
      .join('')
    return `<rect x="7" y="7" width="160" height="94" rx="2" fill="#f1f5fa" stroke="#a9b4cc" stroke-dasharray="4 4"/><path d="M7 88H167" stroke="#a9b4cc"/>${trees}${text(17, 34, 18, `${mon(m)} 月`, `${BOLD} ${INK_FILL}`)}`
  }

  let cols = 0
  let revealed = false
  const drawSheet = (force = false) => {
    const c = sheetEl.clientWidth < 520 ? 2 : 3
    if (c === cols && !force) return
    cols = c
    const pad = 26
    compact = sheetEl.clientWidth < c * 300
    const rows = Math.ceil(drawn.length / c)
    const w = c * SW + pad * 2
    const perRow = c === 2 ? 3 : 6
    const k = (c * SW) / perRow / 174
    const top = pad + rows * SH + 62
    const h = top + Math.ceil(drafts.length / perRow) * 108 * k + pad
    sheetEl.innerHTML = svg(
      w,
      h,
      `<rect width="${w}" height="${h}" rx="4" fill="#fff"/>${drawn
        .map((m, i) => {
          const counted = stats.months[m]
          const place = `transform="translate(${pad + (i % c) * SW} ${pad + Math.floor(i / c) * SH})"`
          const title = `${m.slice(0, 4)} 年 ${mon(m)} 月`
          // a month without analytics has nothing to open, only a tooltip
          return counted
            ? `<g class="hit month" data-m="${m}" tabindex="0" role="button" aria-label="${title}，${nf(counted[0])} 位访客，看细节" ${place}>${stamp(m)}</g>`
            : `<g class="month" data-draft="${m}" tabindex="0" role="img" aria-label="${title}，还没装统计，${noStats(m)}" ${place}>${stamp(m)}</g>`
        })
        .join(
          ''
        )}${perf(pad, pad, SW, SH, c, rows, 'var(--st-hole)')}${text(pad + 6, top - 14, 18, '2025', `${BOLD} ${INK_FILL}`)}${drafts
        .map(
          (m, i) =>
            `<g class="draft" data-draft="${m}" tabindex="0" role="img" aria-label="2025 年 ${mon(m)} 月，还没装统计，${noStats(m)}" transform="translate(${n1(pad + (i % perRow) * 174 * k)} ${n1(top + Math.floor(i / perRow) * 108 * k)}) scale(${k.toFixed(3)})">${draft(m)}${friendsIn(
              m
            )
              .map((f) => postmark(f, 134, 60, 0.84, -10))
              .join('')}</g>`
        )
        .join('')}`
    )
    if (revealed || still.matches) return
    revealed = true
    const months = [...sheetEl.querySelectorAll('.month')]
    months.forEach((g) => g.classList.add('pre'))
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
    months.forEach((g) => seen.observe(g))
  }

  /* ---------- the night map ---------- */
  let mapMode = ''
  let flown = false
  const drawMap = () => {
    const small = mapEl.clientWidth < 520
    if (mapMode === String(small)) return
    mapMode = String(small)
    const [W, H, scale] = small ? [620, 470, 1.4] : [860, 440, 1]
    const { svg: art, planes } = worldMap(W, H, stats.countries, scale)
    // the same white sheet and pinholes as the year above
    const edge = small ? 20 : 26
    const pad = edge + 14
    const w = W + pad * 2
    const h = H + pad * 2
    mapEl.innerHTML = svg(
      w,
      h,
      `<rect width="${w}" height="${h}" fill="#fff"/><svg x="${pad}" y="${pad}" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${art}</svg>${perf(edge, edge, w - edge * 2, h - edge * 2, 1, 1, 'var(--st-hole)')}`,
      'role="img" aria-label="世界地图：亮灯的地方都有人来过"'
    )
    if (flown || still.matches) return
    flown = true
    const els = [...mapEl.querySelectorAll<SVGGElement>('.pl')]
    const anims = els.map((el, i) => {
      const a = el.animate(
        planes[i].frames.map((transform, s) => ({
          transform,
          opacity: s === 0 ? 0 : 1,
          easing: 'linear'
        })),
        {
          duration: 1700,
          delay: planes[i].delay,
          fill: 'backwards',
          easing: 'cubic-bezier(.2,.7,.25,1)'
        }
      )
      a.pause()
      return a
    })
    const seen = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        seen.disconnect()
        anims.forEach((a) => a.play())
      },
      { threshold: 0.35 }
    )
    seen.observe(mapEl)
  }
  const focusPlace = (code: string | null) => {
    mapEl.classList.toggle('focus', !!code)
    mapEl
      .querySelectorAll<SVGElement>('[data-c]')
      .forEach((g) => g.classList.toggle('on', g.dataset.c === code))
  }

  /* ---------- the stamper: drop, press, leave ink, lift ---------- */
  const tool = document.createElement('div')
  tool.className = 'st-stamper'
  tool.ariaHidden = 'true'
  tool.innerHTML = STAMPER
  let run = 0
  const press = async (target: Element, host: HTMLElement) => {
    const me = ++run
    const ink = target.querySelector<SVGGElement>('.ink')
    if (!ink) return
    const a = ink.getBoundingClientRect()
    const b = host.getBoundingClientRect()
    const x = a.left + a.width / 2 - b.left
    const y = a.top + a.height / 2 - b.top
    const z = Math.max(0.36, Math.min(1.9, (a.width / 132) * 1.02))
    const pose = (dx: number, dy: number, rot: number, s = 1) =>
      `translate(${dx}px,${dy}px) rotate(${rot}deg) scale(${z * s})`
    host.append(tool)
    tool.style.cssText = `display:block;left:${x - 75}px;top:${y - 194}px;--ink:${(target as SVGElement).style.getPropertyValue('--ink')}`
    const drop = tool.animate(
      [
        { transform: pose(46, -150 * z, 10), opacity: 0, easing: 'ease-out' },
        {
          transform: pose(0, -115 * z, 5),
          opacity: 1,
          offset: 0.34,
          easing: 'cubic-bezier(.55,0,.9,.5)'
        },
        { transform: pose(0, 0, 0), offset: 0.52 },
        { transform: pose(0, 3, 0, 0.97), offset: 0.64, easing: 'ease-out' },
        { transform: pose(0, -80 * z, -3), opacity: 0 }
      ],
      { duration: 1050, fill: 'forwards' }
    )
    await pause(546)
    if (me === run) {
      host.firstElementChild?.animate(
        [
          { transform: 'translateY(0)' },
          { transform: 'translateY(5px)' },
          { transform: 'translateY(0)' }
        ],
        { duration: 190, easing: 'ease-out' }
      )
      await pause(105)
    }
    target.classList.remove('wait')
    ink.animate(
      [
        { opacity: 0.3, transform: 'scale(1.06)' },
        { opacity: 1, transform: 'scale(1)' }
      ],
      { duration: 180, easing: 'ease-out' }
    )
    await drop.finished.catch(() => {})
    drop.cancel()
    if (me === run) tool.style.display = 'none'
  }

  /* ---------- friend card ---------- */
  let current = friends[friends.length - 1]
  let tall = true
  const show = (kind: string) => {
    dialog.dataset.kind = kind
    if (!dialog.open) dialog.showModal()
    dialog.scrollTop = 0
  }
  const drawCard = () => {
    cardEl.innerHTML = cards.cardSvg(current, tall)
    dialog.dataset.shape = tall ? 'tall' : 'wide'
    sideEl
      .querySelectorAll<HTMLElement>('[data-tall]')
      .forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.tall === '1') === tall)))
  }
  const openFriend = (f: Friend, stampIt = true) => {
    current = f
    // "applied through the links page" is bookkeeping, not something to quote
    const note = /^通过友链申请/.test(f.note) ? '' : f.note
    sideEl.innerHTML = `<p class="st-eyebrow">${f.trial ? '试盖' : `第 ${f.i + 1} 位朋友`}</p><h2>${esc(f.name)}</h2>${f.intro ? `<p class="st-lead">${esc(f.intro)}</p>` : ''}${note ? `<figure class="st-note"><blockquote>${esc(note)}</blockquote><figcaption>Joye</figcaption></figure>` : ''}<p class="st-since">${f.trial ? '加了友链，这枚邮戳才会留在邮票上。' : `${zhDate(f.since)}相识`}</p>${f.trial ? `<a class="st-btn" href="#apply-links" data-act="apply">去申请友链</a>` : `<a class="st-visit" href="${esc(f.url)}" target="_blank" rel="noopener noreferrer">${esc(f.host)}</a>`}<div class="st-share"><h3>分享卡</h3><div class="st-seg" role="group" aria-label="卡片比例"><button type="button" data-tall="1">竖版</button><button type="button" data-tall="0">横版</button></div><div class="st-acts"><button type="button" class="st-btn st-btn-main" data-act="save">保存图片</button><button type="button" class="st-btn" data-act="copy">复制文案</button></div><p class="st-msg" data-st="msg" role="status"></p></div>`
    guestsEl.innerHTML = ''
    drawCard()
    show('friend')
    if (!f.trial) history.replaceState(null, '', `#${encodeURIComponent(f.host)}`)
    if (!stampIt || still.matches) return
    const g = cardEl.querySelector('.pm')
    g?.classList.add('wait')
    setTimeout(() => g?.isConnected && press(g, cardEl), 260)
  }
  const say = (message: string) => {
    const msg = sideEl.querySelector('[data-st="msg"]')
    if (msg) msg.textContent = message
  }

  let font: Promise<string> | undefined
  const loadFont = () =>
    (font ??= fetch('/fonts/Satoshi-Variable.ttf')
      .then((res) => res.blob())
      .then(
        (blob) =>
          new Promise<string>((done, fail) => {
            const reader = new FileReader()
            reader.onload = () => done(String(reader.result))
            reader.onerror = () => fail(reader.error)
            reader.readAsDataURL(blob)
          })
      ))
  const save = async () => {
    const [w, h] = CARD_SIZE[tall ? 'tall' : 'wide']
    let url = ''
    try {
      say('正在生成图片')
      const source = cards.cardSvg(current, tall, await loadFont())
      url = URL.createObjectURL(new Blob([source], { type: 'image/svg+xml' }))
      const img = new Image()
      img.src = url
      await img.decode()
      // the embedded font needs a moment after decode, or the first export falls back
      await pause(120)
      const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h })
      canvas.getContext('2d')!.drawImage(img, 0, 0)
      const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/png'))
      if (!blob) throw new Error('no image')
      const href = URL.createObjectURL(blob)
      Object.assign(document.createElement('a'), {
        href,
        download: `joyeblog-stamp-${current.i + 1}.png`
      }).click()
      setTimeout(() => URL.revokeObjectURL(href), 10_000)
      say('图片已保存')
    } catch {
      font = undefined
      say('图片没存成，可以直接截图')
    } finally {
      URL.revokeObjectURL(url)
    }
  }
  const copy = async () => {
    const link = current.trial
      ? `${SITE}/links#stamps`
      : `${SITE}/links#${encodeURIComponent(current.host)}`
    try {
      await navigator.clipboard.writeText(
        `我的邮戳盖在了 Joye Blog 的邮票上，第 ${current.i + 1} 枚。${cards.story(current)}\n${link}`
      )
      say('文案已复制')
    } catch {
      say('复制失败，请检查浏览器权限')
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
    show('month')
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
    const { f, draft: d, m, c } = g.dataset
    if (f) return [friends[+f].name, `${zhDate(friends[+f].since)}来的，点开看分享卡`]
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
      const n = Math.round(row[1] / PLANE)
      return [placeName(c), `${nf(row[1])} 位访客` + (n ? `，${n} 架纸飞机` : '，还凑不满一架')]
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
        ? target.closest<SVGElement>('[data-f],[data-draft],[data-m],[data-c]')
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

  const friendFromHash = () => {
    const host = decodeURIComponent(location.hash.slice(1))
    return friends.find((x) => x.host === host)
  }

  /* ---------- events ---------- */
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'touch') tell(e.target, e.clientX, e.clientY)
    pickDay(e)
  })
  addEventListener('scroll', hideTip, { passive: true })
  root.addEventListener('focusin', (e) => {
    if (!(e.target instanceof SVGElement) || !e.target.matches(':focus-visible')) return
    const r = e.target.getBoundingClientRect()
    tell(e.target, r.left, r.bottom - 12)
  })
  root.addEventListener('focusout', hideTip)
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
    // the form is further down this same page
    if (near('[data-act="apply"]')) return dialog.close()
    if (near('[data-act="save"]')) return void save()
    if (near('[data-act="copy"]')) return void copy()
    const f = near('[data-f]')
    if (f) {
      hideTip()
      return openFriend(friends[+(f.dataset.f ?? 0)])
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
    run++
    tool.style.display = 'none'
    if (friendFromHash()) history.replaceState(null, '', location.pathname + location.search)
  })

  $<HTMLFormElement>('try').addEventListener('submit', async (e) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget as HTMLFormElement)
    const value = (k: string) => String(form.get(k) ?? '').trim()
    const host =
      value('url')
        .replace(/^https?:\/\/(www\.)?/, '')
        .replace(/\/$/, '') || 'example.com'
    friends.length = data.friends.length
    const guest: Friend = {
      i: friends.length,
      name: value('name') || '新朋友',
      url: `https://${host}`,
      host,
      intro: value('intro'),
      since: lastDay,
      note: '',
      motif: null,
      ink: 'blue',
      trial: true
    }
    friends.push(guest)
    drawSheet(true)
    const g = sheetEl.querySelector('.wait')
    g?.scrollIntoView({ block: 'center', behavior: still.matches ? 'auto' : 'smooth' })
    if (g && !still.matches) {
      await pause(650)
      await press(g, sheetEl)
      await pause(450)
    } else g?.classList.remove('wait')
    openFriend(guest, false)
  })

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
    .map(([y, s, body]) => svg(34, 34, at(17, y, s, body), 'width="34" height="34"'))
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
    if (f) openFriend(f)
  }
  addEventListener('hashchange', openFromHash)
  openFromHash()
}
