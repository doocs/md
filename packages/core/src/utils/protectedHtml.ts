/**
 * Diagram markup that must reach the output unsanitized (DOMPurify drops
 * foreignObject content) is wrapped in comment delimiters and restored after
 * sanitizing. The token is created for one render and thrown away when that
 * HTML is sanitized: a token that leaked into an attribute cannot be reused
 * on a later document.
 */
function createToken(): string {
  const bytes = new Uint8Array(16)
  // getRandomValues, unlike randomUUID, also exists on plain-http origins.
  if (globalThis.crypto?.getRandomValues)
    globalThis.crypto.getRandomValues(bytes)
  else
    bytes.forEach((_, i) => bytes[i] = Math.floor(Math.random() * 256))
  return Array.from(bytes, byte => byte.toString(16).padStart(2, `0`)).join(``)
}

let activeToken: string | null = null

function token(): string {
  if (!activeToken)
    activeToken = createToken()
  return activeToken
}

const RAW_TEXT_TAGS = new Set([`textarea`, `title`, `script`, `style`, `xmp`, `iframe`, `noembed`, `noframes`, `noscript`, `plaintext`])

/**
 * True when `index` is in element content. A match inside an attribute or a
 * raw-text element (textarea, title, …) must not become a placeholder: the
 * serializer would escape it and the token would ship in the URL or text.
 */
function isElementContent(html: string, index: number): boolean {
  let quote: `"` | `'` | null = null
  let inTag = false
  let raw: string | null = null
  let tagName = ``

  for (let i = 0; i < index;) {
    if (raw) {
      const close = `</${raw}`
      if (html.slice(i, i + close.length).toLowerCase() === close) {
        raw = null
        i += close.length
        continue
      }
      i++
      continue
    }

    if (quote) {
      if (html[i] === quote)
        quote = null
      i++
      continue
    }

    if (inTag) {
      const ch = html[i]
      if (ch === `"` || ch === `'`) {
        quote = ch
      }
      else if (ch === `>`) {
        inTag = false
        if (RAW_TEXT_TAGS.has(tagName))
          raw = tagName
        tagName = ``
      }
      i++
      continue
    }

    if (html.startsWith(`<!--`, i)) {
      const end = html.indexOf(`-->`, i + 4)
      i = end === -1 ? html.length : end + 3
      continue
    }

    if (html[i] === `<`) {
      const match = /^<\/?([a-z][\w:-]*)/i.exec(html.slice(i))
      tagName = html[i + 1] === `/` ? `` : (match?.[1]?.toLowerCase() ?? ``)
      inTag = true
      i++
      continue
    }

    i++
  }

  return !quote && !inTag && !raw
}

/** Mark trusted, renderer-generated HTML so `sanitizeHtml` leaves it as is. */
export function protectHtml(html: string): string {
  const current = token()
  return `<!--md-protected:${current}-->${html}<!--/md-protected:${current}-->`
}

/**
 * Swap protected blocks for placeholders that survive sanitizing. `restore`
 * puts the blocks back without their delimiters. Blocks that sit in an
 * attribute or raw text are removed, so the token never reaches the output.
 */
export function extractProtectedHtml(html: string): { html: string, restore: (sanitized: string) => string } {
  const current = activeToken
  activeToken = null
  if (!current) {
    return { html, restore: sanitized => sanitized }
  }

  const blocks: string[] = []
  const blockRegex = new RegExp(`<!--md-protected:${current}-->([\\s\\S]*?)<!--/md-protected:${current}-->`, `g`)
  const placeholderRegex = new RegExp(`<span data-md-protected="${current}-(\\d+)"></span>`, `g`)
  const extracted = html.replace(blockRegex, (...args: [string, string, number]) => {
    const [, inner, offset] = args
    if (!isElementContent(html, offset))
      return ``
    blocks.push(inner)
    return `<span data-md-protected="${current}-${blocks.length - 1}"></span>`
  })

  return {
    html: extracted,
    restore: (sanitized) => {
      return sanitized.replace(placeholderRegex, (...args: [string, string, number]) => {
        const [, index, offset] = args
        if (!isElementContent(sanitized, offset))
          return ``
        return blocks[Number(index)] ?? ``
      })
    },
  }
}
