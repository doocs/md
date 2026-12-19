import { describe, expect, it } from 'vitest'
import { allowedMediaUrl, mediaProxyUrls } from './media-url'

describe(`video media proxy URLs`, () => {
  it(`allows only credential-free HTTPS Volcengine media hosts`, () => {
    expect(allowedMediaUrl(`https://ark-acg-cn-beijing.tos-cn-beijing.volces.com/clip.mp4?sig=1`))
      .toBe(`https://ark-acg-cn-beijing.tos-cn-beijing.volces.com/clip.mp4?sig=1`)
    expect(allowedMediaUrl(`http://ark-acg-cn-beijing.tos-cn-beijing.volces.com/clip.mp4`)).toBeNull()
    expect(allowedMediaUrl(`https://evil.example/clip.mp4`)).toBeNull()
    expect(allowedMediaUrl(`https://user:pass@cdn.volces.com/clip.mp4`)).toBeNull()
  })

  it(`falls back to the matching Cloudflare preview worker from a Surge preview`, () => {
    const urls = mediaProxyUrls(`https://cdn.volces.com/clip.mp4`, {
      origin: `https://doocs-md-preview-pr-2082.surge.sh`,
      hostname: `doocs-md-preview-pr-2082.surge.sh`,
      base: `/`,
    })
    expect(urls[0]).toBe(`https://doocs-md-preview-pr-2082.surge.sh/video-media?url=${encodeURIComponent(`https://cdn.volces.com/clip.mp4`)}`)
    expect(urls).toContain(`https://md-pr-2082.doocs.workers.dev/video-media?url=${encodeURIComponent(`https://cdn.volces.com/clip.mp4`)}`)
  })
})
