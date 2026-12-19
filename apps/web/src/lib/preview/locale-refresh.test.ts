// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { previewNeedsLocaleRefresh } from './locale-refresh'

describe(`previewNeedsLocaleRefresh`, () => {
  it(`skips a plain article after diagrams and math have settled`, () => {
    const root = document.createElement(`div`)
    root.innerHTML = `<p>Hello</p><div class="mermaid-diagram" data-md-diagram-state="ready"><svg></svg></div>`

    expect(previewNeedsLocaleRefresh(`# Hello\n\n\`\`\`mermaid\ngraph TD\nA-->B\n\`\`\``, {
      countStatus: false,
      citeStatus: false,
      root,
    })).toBe(false)
  })

  it(`refreshes when the preview still shows locale-dependent copy`, () => {
    expect(previewNeedsLocaleRefresh(`See[^1]\n\n[^1]: note`, {
      countStatus: false,
      citeStatus: false,
    })).toBe(true)

    expect(previewNeedsLocaleRefresh(`<![a](https://example.com/a.png),![b](https://example.com/b.png)>`, {
      countStatus: false,
      citeStatus: false,
    })).toBe(true)

    expect(previewNeedsLocaleRefresh(`plain`, {
      countStatus: true,
      citeStatus: false,
    })).toBe(true)
  })

  it(`refreshes while a diagram or formula is still pending`, () => {
    const root = document.createElement(`div`)
    root.innerHTML = `<div class="mermaid-diagram" data-md-diagram-state="loading">Loading</div>`

    expect(previewNeedsLocaleRefresh(`\`\`\`mermaid\ngraph TD\nA-->B\n\`\`\``, {
      countStatus: false,
      citeStatus: false,
      root,
    })).toBe(true)
  })
})
