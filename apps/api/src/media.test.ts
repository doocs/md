import { describe, expect, it, vi } from 'vitest'
import { mediaHandler } from './media'

describe(`media proxy`, () => {
  it(`rejects hosts outside Volcengine`, async () => {
    const response = await mediaHandler({
      req: { query: () => `https://evil.example/clip.mp4` },
      text: (body: string, status: number) => new Response(body, { status }),
    } as never)
    expect(response.status).toBe(400)
  })

  it(`returns an allowlisted video`, async () => {
    vi.stubGlobal(`fetch`, vi.fn(async () => new Response(`movie`, { headers: { 'Content-Type': `video/mp4` } })))
    const response = await mediaHandler({
      req: { query: () => `https://cdn.volces.com/clip.mp4` },
      text: (body: string, status: number) => new Response(body, { status }),
    } as never)
    expect(response.status).toBe(200)
    expect(await response.text()).toBe(`movie`)
    vi.unstubAllGlobals()
  })
})
