import { describe, expect, it } from 'vitest'
import { initRenderer } from '../renderer'
import { renderMarkdown, sanitizeHtml } from './markdownHelpers'
import { protectHtml } from './protectedHtml'

const PAYLOAD = `<img src=x onerror=alert(1)>`
const FOREIGN_OBJECT = `<svg><foreignObject><div class="label">Node</div></foreignObject></svg>`

function render(markdown: string): string {
  return renderMarkdown(markdown, initRenderer({})).html
}

describe(`sanitizeHtml`, () => {
  it(`keeps diagram markup that an extension marked as trusted`, () => {
    expect(sanitizeHtml(FOREIGN_OBJECT)).not.toContain(`class="label"`)
    expect(sanitizeHtml(`<p>a</p>${protectHtml(FOREIGN_OBJECT)}<p>b</p>`)).toBe(`<p>a</p>${FOREIGN_OBJECT}<p>b</p>`)
  })

  it(`does not put the delimiters of trusted markup into the output`, () => {
    expect(sanitizeHtml(protectHtml(FOREIGN_OBJECT))).not.toContain(`<!--`)
  })

  // Before the delimiters carried a random token, writing them by hand in
  // Markdown got any HTML past the sanitizer.
  it.each([
    [`mermaid`, `<!--mermaid-start-->${PAYLOAD}<!--mermaid-end-->`],
    [`infographic`, `<!--infographic-start-->${PAYLOAD}<!--infographic-end-->`],
    [`plantuml`, `<!--plantuml-start:abc-->${PAYLOAD}<!--plantuml-end:abc-->`],
    [`generic`, `<!--md-protected-->${PAYLOAD}<!--/md-protected-->`],
    [`generic with a guessed token`, `<!--md-protected:00000000000000000000000000000000-->${PAYLOAD}<!--/md-protected:00000000000000000000000000000000-->`],
  ])(`sanitizes HTML between hand-written %s delimiters`, (_, source) => {
    for (const html of [sanitizeHtml(source), render(source), render(`text ${source} text`)]) {
      expect(html).not.toContain(`onerror`)
      expect(html).toContain(`<img src="x">`)
    }
  })

  it(`does not let a hand-written placeholder pull in a diagram`, () => {
    const html = sanitizeHtml(`<span data-md-protected="0"></span>${protectHtml(FOREIGN_OBJECT)}`)

    expect(html.match(/foreignObject>/g)).toHaveLength(2)
    expect(html).toContain(`<span data-md-protected="0"></span>`)
  })

  it(`retires a protection token after it has been used once`, () => {
    const wrapped = protectHtml(PAYLOAD)

    expect(sanitizeHtml(`<p>${wrapped}</p>`)).toContain(`onerror`)
    expect(sanitizeHtml(wrapped)).not.toContain(`onerror`)
    expect(sanitizeHtml(wrapped)).toContain(`<img src="x">`)
  })

  it(`drops trusted markup that was captured by an attribute`, () => {
    const html = sanitizeHtml(`<img src='${protectHtml(PAYLOAD)}'>`)

    expect(html).not.toContain(`onerror`)
    expect(html).not.toMatch(/md-protected:[0-9a-f]/)
    expect(html).not.toContain(`data-md-protected`)
  })

  it(`drops trusted markup hidden in a textarea`, () => {
    const html = sanitizeHtml(`<textarea>${protectHtml(PAYLOAD)}</textarea>`)

    expect(html).not.toContain(`onerror`)
    expect(html).not.toMatch(/md-protected:[0-9a-f]/)
  })

  it(`still renders a mermaid block`, () => {
    const html = render(`\`\`\`mermaid\ngraph TD\n  A --> B\n\`\`\``)

    expect(html).toMatch(/<div id="mermaid-[^"]+" class="mermaid-diagram"/)
    expect(html).not.toContain(`<!--`)
  })
})
