import { afterEach, describe, expect, it, vi } from 'vitest'
import { initRenderer } from '../renderer/renderer-impl'
import { renderMarkdown } from '../utils/markdownHelpers'

const mermaid = vi.hoisted(() => {
  let release: (() => void) | undefined
  const gate = new Promise<void>((resolve) => {
    release = resolve
  })
  return {
    initialize: vi.fn(),
    render: vi.fn(async (id: string) => {
      await gate
      return { svg: `<svg id="${id}" viewBox="0 0 10 10"></svg>` }
    }),
    release: () => release!(),
  }
})

vi.mock(`mermaid`, () => ({
  default: { initialize: mermaid.initialize, render: mermaid.render },
}))

function render(md: string): string {
  return renderMarkdown(md, initRenderer({ themeMode: `light` })).html
}

describe(`mermaid extension`, () => {
  afterEach(() => {
    document.body.innerHTML = ``
  })

  it(`shares a pending render so re-renders cannot clash on the element id`, async () => {
    const markdown = `\`\`\`mermaid\ngraph TD\n  A --> B\n\`\`\``
    const host = document.createElement(`div`)
    document.body.append(host)

    host.innerHTML = render(markdown)
    host.innerHTML = render(markdown)
    await vi.waitFor(() => expect(mermaid.render).toHaveBeenCalled())
    mermaid.release()

    await vi.waitFor(() => expect(host.querySelector(`.mermaid-diagram svg`)).not.toBeNull())
    expect(mermaid.render).toHaveBeenCalledTimes(1)
    expect(render(markdown)).toContain(`viewBox="0 0 10 10"`)
  })

  it(`shows a render error as text, not markup`, async () => {
    // Mermaid parse errors quote the offending diagram line verbatim.
    mermaid.render.mockRejectedValueOnce(
      new Error(`Parse error on line 2: A --> <img src=x onerror=alert(1)>`),
    )
    const host = document.createElement(`div`)
    document.body.append(host)

    host.innerHTML = render(`\`\`\`mermaid\ngraph TD\n  A --> <img src=x onerror=alert(1)>\n\`\`\``)

    await vi.waitFor(() =>
      expect(host.querySelector(`.mermaid-diagram`)?.getAttribute(`data-md-diagram-state`)).toBe(`error`),
    )
    expect(host.querySelector(`img`)).toBeNull()
    expect(host.textContent).toContain(`A --> <img src=x onerror=alert(1)>`)
  })

  it(`keeps the diagram source when there is no DOM to hydrate into`, () => {
    vi.stubGlobal(`window`, undefined)
    let html = ``
    try {
      html = render(`\`\`\`mermaid\ngraph LR\n  X --> Y\n\`\`\``)
    }
    finally {
      vi.unstubAllGlobals()
    }

    expect(html).toContain(`<pre class="mermaid"`)
    expect(html).toContain(`graph LR`)
    expect(html).toContain(`X --&gt; Y`)
    expect(html).not.toContain(`Loading Mermaid`)
  })
})
