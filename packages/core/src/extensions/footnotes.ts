import type { MarkedExtension, Tokens } from 'marked'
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

export function markedFootnotes(): MarkedExtension {
  const fnMap = new Map<string, MapContent>()

  return {
    hooks: {
      preprocess(markdown) {
        fnMap.clear()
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
          const fnInner = `
                <code>${index}.</code> 
                <span>${this.parser.parseInline(token.tokens ?? [])}</span> 
                    <a id="fnDef-${fnId}" href="#fnRef-${fnId}" style="color: var(--md-primary-color);">\u21A9\uFE0E</a>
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

          const { index } = reference
          return `<sup style="color: var(--md-primary-color);">
                    <a href="#fnDef-${fnId}" id="fnRef-${fnId}">\[${index}\]</a>
                </sup>`
        },
      },
    ],
  }
}
