/** Text filters between the model and the visitor. Both work on a live stream. */

/**
 * DeepSeek sometimes writes a tool call as plain text (`<｜｜DSML｜｜ …`) when it
 * wants a tool it can't have. That must never reach a visitor: everything from
 * the marker on is swallowed and `leaked` is set so the caller can ask again.
 */
export class LeakGuard {
  leaked = false
  private held = ''

  push(text: string): string {
    if (this.leaked) return ''
    this.held += text
    const at = this.held.search(/<\s*[｜|]/)
    if (at >= 0) {
      this.leaked = true
      const out = this.held.slice(0, at)
      this.held = ''
      return out
    }
    // a marker may be split across chunks: keep a trailing `<` back
    const tail = this.held.match(/<\s*$/)
    const cut = tail ? this.held.length - tail[0].length : this.held.length
    const out = this.held.slice(0, cut)
    this.held = this.held.slice(cut)
    return out
  }

  end(): string {
    const out = this.leaked ? '' : this.held
    this.held = ''
    return out
  }
}

/**
 * Only lets through links that were checked: `[label](url)` keeps its url when
 * `allow` returns one, otherwise just the label is shown. A half-written link
 * is held back until it closes, so a visitor never sees a made-up address.
 */
export class LinkGuard {
  private held = ''

  constructor(private readonly allow: (url: string) => string | null) {}

  push(text: string): string {
    this.held += text
    return this.drain(false)
  }

  end(): string {
    return this.drain(true)
  }

  private drain(final: boolean): string {
    let out = ''
    while (this.held) {
      const at = this.held.indexOf('[')
      if (at < 0) {
        out += this.held
        this.held = ''
        break
      }
      out += this.held.slice(0, at)
      this.held = this.held.slice(at)
      const link = this.held.match(
        /^\[((?:[^[\]\n]|\[[^[\]\n]*\]){0,300})\]\(\s*<?([^()\s>]{1,600})>?\s*\)/
      )
      if (link) {
        const url = this.allow(link[2])
        out += url ? `[${link[1]}](${url})` : link[1]
        this.held = this.held.slice(link[0].length)
        continue
      }
      const open =
        /^\[(?:[^[\]\n]|\[[^[\]\n]*\]?){0,300}$/.test(this.held) ||
        /^\[(?:[^[\]\n]|\[[^[\]\n]*\]){0,300}\](?:\([^()\n]{0,610})?$/.test(this.held)
      if (open && !final) break
      out += '['
      this.held = this.held.slice(1)
    }
    return out
  }
}

/** Server-sent events → parsed `data:` payloads. */
export async function* parseSSE(body: ReadableStream<Uint8Array>): AsyncGenerator<unknown> {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  try {
    for (;;) {
      const { value, done } = await reader.read()
      buffer += done ? decoder.decode() + '\n' : decoder.decode(value, { stream: true })
      let end: number
      while ((end = buffer.indexOf('\n')) >= 0) {
        const line = buffer.slice(0, end).trimEnd()
        buffer = buffer.slice(end + 1)
        if (!line.startsWith('data:')) continue
        const data = line.slice(5).trim()
        if (data === '[DONE]') return
        if (data) yield JSON.parse(data)
      }
      if (done) return
    }
  } finally {
    await reader.cancel().catch(() => {})
  }
}
