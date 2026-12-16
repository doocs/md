import { afterEach, describe, expect, it, vi } from 'vitest'
import { getStylesToAdd } from './share-styles'

function stubDocument(href: string) {
  const nodes: Record<string, { href?: string, textContent?: string }> = {
    '#hljs': { href },
    '#md-theme': { textContent: `#output { color: red; }` },
  }
  vi.stubGlobal(`document`, {
    querySelector(selector: string) {
      return nodes[selector] ?? null
    },
  })
}

describe(`getStylesToAdd`, () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it(`fetches a highlight stylesheet once per url`, async () => {
    const href = `https://cdn.example/hljs-once.css`
    stubDocument(href)
    const fetchMock = vi.fn(async () => ({
      text: async () => `.hljs { color: blue; }`,
    }))
    vi.stubGlobal(`fetch`, fetchMock)

    const first = await getStylesToAdd()
    const second = await getStylesToAdd()

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(first).toContain(`.hljs { color: blue; }`)
    expect(second).toBe(first)
  })

  it(`retries a highlight stylesheet after a failed fetch`, async () => {
    const href = `https://cdn.example/hljs-retry.css`
    stubDocument(href)
    const fetchMock = vi.fn()
      .mockRejectedValueOnce(new Error(`offline`))
      .mockResolvedValueOnce({
        text: async () => `.hljs { color: green; }`,
      })
    vi.stubGlobal(`fetch`, fetchMock)

    await expect(getStylesToAdd()).resolves.not.toContain(`.hljs`)
    const second = await getStylesToAdd()

    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(second).toContain(`.hljs { color: green; }`)
  })
})
