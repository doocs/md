import type { MarkedExtension, Token } from 'marked'
import { blockScanLimit, findLineEquals } from '../utils/scan'

/** `&` that does not start an entity already written in the source. */
const BARE_AMPERSAND_REGEX = /&(?!#\d{1,7};|#x[0-9a-f]{1,6};|[a-z][a-z0-9]{1,31};)/gi

/**
 * A toc entry is a link, so it shows what the heading says without the
 * heading's formatting: `## Use **bold**` lists as "Use bold". Tokens from
 * custom extensions keep their source text.
 */
/**
 * Code spans and backslash escapes show their source characters. `&amp;` inside
 * a code span is the five characters `& a m p ;`, so every `&` is escaped.
 * Ordinary text keeps entities the author already wrote.
 */
function escapeLiteral(text: string): string {
  return text
    .replace(/&/g, `&amp;`)
    .replace(/</g, `&lt;`)
    .replace(/>/g, `&gt;`)
}

function escapeText(text: string): string {
  return text
    .replace(BARE_AMPERSAND_REGEX, `&amp;`)
    .replace(/</g, `&lt;`)
    .replace(/>/g, `&gt;`)
}

function headingPlainText(tokens: Token[]): string {
  return tokens.map((token) => {
    switch (token.type) {
      case `html`:
        return ``
      case `br`:
        return ` `
      case `text`:
        return escapeText(token.text as string)
      case `escape`:
      case `codespan`:
        return escapeLiteral(token.text as string)
      default:
        return `tokens` in token && token.tokens
          ? headingPlainText(token.tokens)
          : escapeLiteral(token.raw)
    }
  }).join(``)
}

/** marked extension: [TOC] syntax for nested table of contents */
export function markedToc(): MarkedExtension {
  let headings: { text: string, depth: number, index: number }[] = []

  return {
    hooks: {
      preprocess(markdown) {
        headings = []
        return markdown
      },
    },
    walkTokens(token) {
      if (token.type === `heading`) {
        const text = (token.tokens
          ? headingPlainText(token.tokens)
          : escapeText(token.text || ``)
        ).trim()
        const depth = token.depth || 1
        const index = headings.length
        headings.push({ text, depth, index })
      }
    },
    extensions: [
      {
        name: `toc`,
        level: `block`,
        start(src) {
          // Match [TOC] on its own line only, in any letter case
          return findLineEquals(src, `[TOC]`, blockScanLimit(src), true)
        },
        tokenizer(src) {
          const match = /^\[TOC\](?=[\t ]*(?:\n|$))/i.exec(src)
          if (match) {
            return {
              type: `toc`,
              raw: match[0],
            }
          }
        },
        renderer() {
          const tocHeadings = headings.filter(h => h.depth !== 1)
          if (!tocHeadings.length)
            return ``
          const minDepth = Math.min(...tocHeadings.map(h => h.depth))
          let html = `<nav class="markdown-toc"><ul class="toc-ul toc-level-${minDepth} pl-4 border-l ml-2">`
          let lastDepth = minDepth
          tocHeadings.forEach(({ text, depth, index }) => {
            if (depth > lastDepth) {
              for (let i = lastDepth + 1; i <= depth; i++) {
                html += `<ul class="toc-ul toc-level-${i} pl-4 border-l ml-2">`
              }
            }
            else if (depth < lastDepth) {
              for (let i = lastDepth; i > depth; i--) {
                html += `</ul>`
              }
            }
            html += `<li class="toc-li toc-level-${depth} mb-1"><a class="text-gray-700 hover:text-blue-600 underline transition-colors" href="#${index}">${text}</a></li>`
            lastDepth = depth
          })

          // The outermost list opens at minDepth (h1 is skipped), not at depth 1.
          for (let i = lastDepth; i > minDepth; i--) {
            html += `</ul>`
          }

          html += `</ul></nav>`

          return html
        },
      },
    ],
  }
}
