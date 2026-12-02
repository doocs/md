import { describe, expect, it } from 'vitest'
import { hljs, initRenderer } from '../renderer/renderer-impl'
import { highlightCodeBlock } from './languages'
import { renderMarkdown } from './markdownHelpers'

/** Render a fenced block whose grammar is not bundled, then highlight it the way the preview does once the grammar loads. */
function renderThenHighlight(code: string): Element {
  const { html } = renderMarkdown(`\`\`\`java\n${code}\n\`\`\``, initRenderer({}))
  const host = document.createElement(`div`)
  host.innerHTML = html
  const block = host.querySelector(`code[data-language-pending]`)!
  // The real grammar comes from a CDN; any registered language exercises the same path.
  highlightCodeBlock(block, `plaintext`, hljs)
  return block
}

/** The source as displayed: the formatter turns newlines into <br> and spaces into non-breaking spaces. */
function displayedCode(block: Element): string {
  block.querySelectorAll(`br`).forEach(br => br.replaceWith(`\n`))
  return block.textContent.replace(/\u00A0/g, ` `)
}

describe(`highlightCodeBlock`, () => {
  it.each([
    [`entities`, `String s = text.replace("&", "&amp;").replace("<", "&lt;");`],
    [`an escaped quote entity`, `out.print("&quot;quoted&quot;");`],
    [`markup and quotes`, `String html = "<a href=\\"x\\" title='y'>&copy;</a>";`],
    [`several lines`, `if (a < b && c > d) {\n  return "&copy;";\n}`],
  ])(`keeps code with %s intact after the deferred highlight`, (_, code) => {
    expect(displayedCode(renderThenHighlight(code))).toBe(code)
  })

  it(`does not let the fence info string break out of its attributes`, () => {
    // Unsanitized output, as returned to callers that use renderMarkdownToHtml directly.
    const host = document.createElement(`div`)
    host.innerHTML = initRenderer({}).renderMarkdownToHtml(`\`\`\`java"onclick="alert(1)\nx\n\`\`\``)
    const block = host.querySelector(`code`)!

    expect(block.hasAttribute(`onclick`)).toBe(false)
    expect(block.getAttribute(`data-language-pending`)).toBe(`java"onclick="alert(1)`)
  })
})
