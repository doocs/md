import { afterEach, describe, expect, it, vi } from 'vitest'
import { initRenderer } from '../renderer/renderer-impl'
import { MD_DIAGRAM_STATE, MD_DIAGRAM_STATE_ATTR } from '../utils/asyncDiagramState'
import { renderMarkdown } from '../utils/markdownHelpers'
import { hydratePendingPlantUmlDiagrams, inlinePendingPlantUml } from './plantuml'

function render(md: string): string {
  return renderMarkdown(md, initRenderer({ themeMode: `light` })).html
}

const SAMPLE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="8"><rect /></svg>`

describe(`plantuml extension`, () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it(`inlines the fetched SVG when there is no document to hydrate`, async () => {
    vi.stubGlobal(`document`, undefined)
    vi.stubGlobal(`fetch`, vi.fn(async () => ({
      ok: true,
      text: async () => SAMPLE_SVG,
    })))

    const html = await inlinePendingPlantUml(render(`\`\`\`plantuml\nAlice -> Bob: hello\n\`\`\``))

    expect(html).toContain(`<svg`)
    expect(html).toContain(`plantuml-diagram`)
    expect(html).not.toContain(`data-plantuml-pending`)
    expect(html).not.toContain(`Alice`)
    expect(html).not.toContain(`Loading PlantUML`)
    expect(fetch).toHaveBeenCalledTimes(1)
  })

  it(`reuses one in-flight fetch when the same diagram is rendered twice`, async () => {
    vi.stubGlobal(`document`, undefined)
    vi.stubGlobal(`fetch`, vi.fn(async () => ({
      ok: true,
      text: async () => SAMPLE_SVG,
    })))

    const markdown = `\`\`\`plantuml\nAlice -> Bob: twice\n\`\`\``
    const first = render(markdown)
    const second = render(markdown)

    expect(first).toContain(`data-plantuml-pending`)
    expect(second).toContain(`data-plantuml-pending`)
    expect(fetch).toHaveBeenCalledTimes(1)

    const html = await inlinePendingPlantUml(first)
    expect(html).toContain(`<svg`)
    expect(html).not.toContain(`data-plantuml-pending`)
  })

  it(`dedupes browser fetches and hydrates a placeholder the fetch could not see`, async () => {
    let release: (svg: string) => void = () => {}
    vi.stubGlobal(`document`, {
      getElementById: () => null,
    })
    vi.stubGlobal(`fetch`, vi.fn(() => new Promise((resolve) => {
      release = (svg: string) => resolve({
        ok: true,
        text: async () => svg,
      })
    })))

    const markdown = `\`\`\`plantuml\nAlice -> Bob: browser\n\`\`\``
    const first = render(markdown)
    const second = render(markdown)
    const id = first.match(/id="(plantuml-[^"]+)"/)?.[1]

    expect(id).toBeTruthy()
    expect(second).toContain(`id="${id}"`)
    expect(first).toContain(MD_DIAGRAM_STATE.loading)
    expect(fetch).toHaveBeenCalledTimes(1)

    const el = {
      id: id!,
      innerHTML: `loading`,
      attrs: { [MD_DIAGRAM_STATE_ATTR]: MD_DIAGRAM_STATE.loading } as Record<string, string>,
      querySelector(sel: string) {
        return sel === `svg, img` && this.innerHTML.includes(`<svg`) ? {} : null
      },
      getAttribute(name: string) {
        return this.attrs[name] ?? null
      },
      setAttribute(name: string, value: string) {
        this.attrs[name] = value
      },
    }
    const root = {
      querySelectorAll(sel: string) {
        return sel === `.plantuml-diagram` ? [el] : []
      },
    }

    release(SAMPLE_SVG)
    await vi.waitFor(() => {
      hydratePendingPlantUmlDiagrams(root as unknown as ParentNode)
      expect(el.innerHTML).toContain(`<svg`)
      expect(el.attrs[MD_DIAGRAM_STATE_ATTR]).toBe(MD_DIAGRAM_STATE.ready)
    })
  })

  it(`reuses the other theme's SVG instead of fetching again`, async () => {
    vi.stubGlobal(`document`, undefined)
    const fetchMock = vi.fn(async () => ({
      ok: true,
      text: async () => SAMPLE_SVG,
    }))
    vi.stubGlobal(`fetch`, fetchMock)

    const markdown = `\`\`\`plantuml\nAlice -> Bob: reuse-theme\n\`\`\``
    const renderer = initRenderer({ themeMode: `dark` })
    const dark = await inlinePendingPlantUml(renderMarkdown(markdown, renderer).html)

    expect(dark).toContain(`<svg`)
    expect(fetchMock).toHaveBeenCalledTimes(1)

    renderer.reset({ themeMode: `light`, reusePlantUmlSvg: true })
    const light = renderMarkdown(markdown, renderer).html

    expect(light).toContain(`<svg`)
    expect(light).not.toContain(`data-plantuml-pending`)
    expect(fetchMock).toHaveBeenCalledTimes(1)

    renderer.reset({ themeMode: `light`, reusePlantUmlSvg: false })
    const pending = renderMarkdown(markdown, renderer).html

    expect(pending).toContain(`data-plantuml-pending`)
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it(`deflate-encodes a large diagram instead of putting the source in the URL`, () => {
    vi.stubGlobal(`document`, undefined)
    const fetchMock = vi.fn(async (_url: string) => ({
      ok: true,
      text: async () => SAMPLE_SVG,
    }))
    vi.stubGlobal(`fetch`, fetchMock)

    const body = `Alice -> Bob: ${`x`.repeat(8000)}`
    render(`\`\`\`plantuml\n${body}\n\`\`\``)

    const url = fetchMock.mock.calls[0]?.[0] ?? ``
    expect(url.startsWith(`https://www.plantuml.com/plantuml/svg/`)).toBe(true)
    expect(url.includes(`~1`)).toBe(false)
    expect(url.length).toBeLessThan(body.length)
  })
})
