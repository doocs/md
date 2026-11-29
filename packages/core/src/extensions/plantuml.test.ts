import { afterEach, describe, expect, it, vi } from 'vitest'
import { initRenderer } from '../renderer/renderer-impl'
import { renderMarkdown } from '../utils/markdownHelpers'
import { inlinePendingPlantUml } from './plantuml'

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
})
