import type { MarkedExtension, Tokens } from 'marked'
import { escapeHtml } from '../utils/basicHelpers'

/**
 * A marked extension to support footnotes syntax.
 * Syntax:
 *  This is a footnote reference[^1][^2].
 *
 *  [^1]: .....
 *  [^2]: .....
 */

interface MapContent {
  index: number
  text: string
}

/**
 * Alphanumeric ids stay readable (`fnDef-1`). Anything else is hex-encoded
 * with a leading underscore so quotes, spaces, and non-ASCII cannot break
 * the attribute or collide with a plain id.
 */
function encodeFootnoteKey(fnId: string): string {
  if (/^[A-Z0-9]+$/i.test(fnId))
    return fnId
  let hex = ``
  for (const ch of fnId)
    hex += ch.codePointAt(0)!.toString(16)
  return `_${hex}`
}

function footnoteDomId(kind: `fnDef` | `fnRef`, fnId: string, occurrence = 1): string {
  const base = `${kind}-${encodeFootnoteKey(fnId)}`
  return occurrence > 1 ? `${base}-${occurrence}` : base
}

/** Hover text, without the Markdown markers the definition still renders below. */
function footnotePlainTitle(text: string): string {
  return text
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, `$1`)
    .replace(/\[([^\]]+)\]\[[^\]]*\]/g, `$1`)
    .replace(/[*_`~]/g, ``)
    .replace(/\s+/g, ` `)
    .trim()
}

function footnoteTitleAttr(text: string): string {
  const flat = footnotePlainTitle(text)
  if (!flat)
    return ``
  return ` title="${escapeHtml(flat)}"`
}

export function markedFootnotes(): MarkedExtension {
  const fnMap = new Map<string, MapContent>()
  const refCounts = new Map<string, number>()

  return {
    hooks: {
      preprocess(markdown) {
        fnMap.clear()
        refCounts.clear()
        return markdown
      },
    },
    extensions: [
      {
        name: `footnoteDef`,
        level: `block`,
        start(src: string) {
          return src.startsWith(`[^`) ? 0 : undefined
        },
        tokenizer(src: string) {
          const match = src.match(/^\[\^(.*)\]:(.*)/)
          if (match) {
            const [raw, fnId] = match
            const text = match[2].trim()
            const index = fnMap.size + 1
            fnMap.set(fnId, { index, text })
            return {
              type: `footnoteDef`,
              raw,
              fnId,
              index,
              text,
              // Queue inline parsing so a reference link defined later in the
              // document is resolved. inlineTokens would run before that.
              tokens: this.lexer.inline(text),
            }
          }
          return undefined
        },
        renderer(token: Tokens.Generic) {
          const { index, fnId } = token
          const defId = footnoteDomId(`fnDef`, fnId)
          // Always the first citation. Later repeats get their own ids.
          const backId = footnoteDomId(`fnRef`, fnId)
          const fnInner = `
                <code>${index}.</code> 
                <span>${this.parser.parseInline(token.tokens ?? [])}</span> 
                    <a id="${defId}" href="#${backId}" style="color: var(--md-primary-color);">\u21A9\uFE0E</a>
                <br>`
          // A lone definition is both first and last, so open and close independently.
          const open = index === 1
            ? `
            <p style="font-size: 80%;margin: 0.5em 8px;word-break:break-all;">`
            : ``
          const close = index === fnMap.size ? `</p>` : ``
          return `${open}${fnInner}${close}`
        },
      },
      {
        name: `footnoteRef`,
        level: `inline`,
        start(src: string) {
          const index = src.indexOf(`[^`)
          return index === -1 ? undefined : index
        },
        tokenizer(src: string) {
          const match = src.match(/^\[\^(.*?)\]/)
          if (match) {
            const [raw, fnId] = match
            return {
              type: `footnoteRef`,
              raw,
              fnId,
            }
          }
        },
        renderer(token: Tokens.Generic) {
          const { fnId } = token
          const reference = fnMap.get(fnId)
          if (!reference) {
            return token.raw
          }

          const occurrence = (refCounts.get(fnId) ?? 0) + 1
          refCounts.set(fnId, occurrence)
          const { index, text } = reference
          const refId = footnoteDomId(`fnRef`, fnId, occurrence)
          const defId = footnoteDomId(`fnDef`, fnId)
          return `<sup style="color: var(--md-primary-color);"><a href="#${defId}" id="${refId}"${footnoteTitleAttr(text)}>[${index}]</a></sup>`
        },
      },
    ],
  }
}
