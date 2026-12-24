import { Fragment, memo, type ReactNode } from 'react'

/**
 * The little Markdown Jojo's answers use, as React nodes: paragraphs, lists,
 * bold, code and links. No HTML ever passes through, and only site paths and
 * https links become clickable (the server has already checked them).
 */
const INLINE =
  /(`[^`\n]+`)|\*\*([^*\n]+(?:\*(?!\*)[^*\n]+)*)\*\*|\[((?:[^[\]\n]|\[[^[\]\n]*\])+)\]\(([^()\s]+)\)/g

function inline(text: string): ReactNode[] {
  const out: ReactNode[] = []
  let at = 0
  for (const m of text.matchAll(INLINE)) {
    if (m.index > at) out.push(text.slice(at, m.index))
    at = m.index + m[0].length
    if (m[1]) out.push(<code key={m.index}>{m[1].slice(1, -1)}</code>)
    else if (m[2]) out.push(<strong key={m.index}>{inline(m[2])}</strong>)
    else if (/^\/(?!\/)/.test(m[4]))
      out.push(
        <a key={m.index} href={m[4]}>
          {inline(m[3])}
        </a>
      )
    else if (/^https:\/\//.test(m[4]))
      out.push(
        <a key={m.index} href={m[4]} target='_blank' rel='noopener noreferrer'>
          {inline(m[3])}
        </a>
      )
    else out.push(m[3])
  }
  if (at < text.length) out.push(text.slice(at))
  return out
}

const BULLET = /^\s*(?:[-*•]|(\d+)[.)、])\s+/

function ChatMarkdown({ text }: { text: string }) {
  const blocks: ReactNode[] = []
  const lines = text.trim().split('\n')
  let i = 0
  while (i < lines.length) {
    const line = lines[i]
    const key = i
    if (!line.trim()) {
      i++
    } else if (/^\s*```/.test(line)) {
      const code: string[] = []
      for (i++; i < lines.length && !/^\s*```/.test(lines[i]); i++) code.push(lines[i])
      i++
      blocks.push(
        <pre key={key} tabIndex={0}>
          <code>{code.join('\n')}</code>
        </pre>
      )
    } else if (BULLET.test(line)) {
      const start = line.match(BULLET)![1]
      const items: { text: string; deep: boolean }[] = []
      for (; i < lines.length; i++) {
        if (BULLET.test(lines[i]))
          items.push({ text: lines[i].replace(BULLET, ''), deep: /^\s{2,}/.test(lines[i]) })
        else if (lines[i].trim() && /^\s/.test(lines[i]))
          items.at(-1)!.text += `\n${lines[i].trim()}`
        // a blank line only ends the list when no item follows
        else if (!lines[i].trim() && BULLET.test(lines[i + 1] ?? '')) continue
        else break
      }
      const List = start ? 'ol' : 'ul'
      blocks.push(
        <List key={key} start={start ? Number(start) : undefined}>
          {items.map((it, n) => (
            <li key={n} data-deep={it.deep ? '' : undefined}>
              {inline(it.text)}
            </li>
          ))}
        </List>
      )
    } else {
      const para: string[] = []
      for (; i < lines.length; i++) {
        if (!lines[i].trim() || BULLET.test(lines[i]) || /^\s*```/.test(lines[i])) break
        para.push(lines[i].replace(/^\s*(?:#{1,6}|>)\s+/, ''))
      }
      blocks.push(
        <p key={key}>
          {para.map((l, n) => (
            <Fragment key={n}>
              {n > 0 && <br />}
              {inline(l)}
            </Fragment>
          ))}
        </p>
      )
    }
  }
  return <>{blocks}</>
}

export default memo(ChatMarkdown)
