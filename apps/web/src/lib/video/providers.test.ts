import type { VideoRequest } from './providers'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { downloadVideo, modelPreset, providers, queryVideo, submitVideo } from './providers'

const fetchMock = vi.fn<typeof fetch>()
const signal = new AbortController().signal
const apiKey = `test-credential`
const image = `data:image/png;base64,ZnJhbWU=`
const url = `https://cdn.example.org/movie.mp4?Expires=42&Signature=a%2Fb`
const prompt = `A train crosses a bridge`

function request(overrides?: Partial<VideoRequest>): VideoRequest {
  const preset = providers.ark
  return {
    provider: `ark`,
    apiKey,
    prompt,
    endpoint: preset.endpoint,
    model: preset.models[0],
    duration: 5,
    resolution: `720p`,
    ratio: `16:9`,
    ...overrides,
  }
}

function replies(...responses: unknown[]) {
  for (const body of responses)
    fetchMock.mockResolvedValueOnce(body instanceof Response ? body : Response.json(body))
}

function jsonBody(index = 0) {
  return JSON.parse(String(fetchMock.mock.calls[index][1]?.body))
}

beforeEach(() => {
  vi.stubGlobal(`fetch`, fetchMock.mockReset())
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe(`ark video protocol`, () => {
  it(`lists the current Seedance model family`, () => {
    expect(providers.ark.models).toEqual([
      `doubao-seedance-2-6-261215`,
      `doubao-seedance-2-5-260628`,
      `doubao-seedance-2-5-flash-261115`,
      `doubao-seedance-2-0-260128`,
      `doubao-seedance-2-0-fast-260128`,
      `doubao-seedance-2-0-mini-260615`,
    ])
    expect(modelPreset(`doubao-seedance-2-6-261215`).resolutions).toEqual([`720p`, `1080p`, `4k`])
    expect(modelPreset(`doubao-seedance-2-0-mini-260615`).durations).toEqual([5, 8, 10, 12, 15])
  })

  it(`submits structured content, then reads the first completed video`, async () => {
    const input = request({ image, model: `doubao-seedance-2-0-260128` })
    replies({ id: `task` }, { status: `running` }, { status: `succeeded`, content: { video_url: url } })
    expect(await submitVideo(input, signal)).toEqual({ id: `task`, status: `pending` })
    expect(jsonBody()).toEqual({
      model: input.model, duration: 5, ratio: `16:9`, resolution: `720p`,
      content: [{ type: `text`, text: prompt }, { type: `image_url`, image_url: { url: image }, role: `first_frame` }],
    })
    expect((await queryVideo(input, `task`, signal)).status).toBe(`pending`)
    expect(await queryVideo(input, `task`, signal)).toEqual({ id: `task`, status: `succeeded`, progress: 100, url })
    expect(fetchMock).toHaveBeenCalledWith(`${input.endpoint}/contents/generations/tasks/task`, expect.objectContaining({
      signal, method: `GET`, headers: { Authorization: `Bearer ${apiKey}` }, credentials: `omit`, redirect: `error`,
    }))
  })

  it(`forces adaptive ratio for Seedance 2.6 first-frame jobs`, async () => {
    replies({ id: `task` })
    await submitVideo(request({ image, ratio: `9:16` }), signal)
    expect(jsonBody().ratio).toBe(`adaptive`)
  })

  it(`surfaces the provider error message without echoing the API key`, async () => {
    replies(Response.json({
      error: { code: `InputTextSensitiveContentDetected`, message: `blocked ${apiKey}` },
    }, { status: 400 }))
    await expect(submitVideo(request(), signal)).rejects.toThrow(`blocked [redacted]`)
  })

  it(`returns the provider failure reason from a finished task`, async () => {
    replies({ status: `failed`, error: { message: `quota exceeded` } })
    expect(await queryVideo(request(), `task`, signal)).toEqual({ id: `task`, status: `failed`, error: `quota exceeded` })
  })
})

describe(`video response boundaries`, () => {
  it.each([`javascript:alert(1)`, `blob:https://example.org/abc`, `https://x:y@example.org/`, `${url}&key=abc`, `${url}&debug=${apiKey}`])(`rejects unsafe result %s`, async (unsafe) => {
    replies({ status: `succeeded`, content: { video_url: unsafe } })
    await expect(queryVideo(request(), `task`, signal)).rejects.toThrow(`ai.video.invalidVideo`)
  })

  it(`rejects invalid inputs and cancelled work before contacting a service`, async () => {
    await expect(submitVideo(request({ endpoint: `http://insecure.example` }), signal)).rejects.toThrow(`ai.video.invalidEndpoint`)
    await expect(submitVideo(request({ image: `file:///tmp/image` }), signal)).rejects.toThrow(`ai.video.invalidImage`)
    await expect(queryVideo(request(), `../other`, signal)).rejects.toThrow(`ai.video.invalidResponse`)
    await expect(submitVideo(request(), AbortSignal.abort())).rejects.toMatchObject({ name: `AbortError` })
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it(`does not accept non-video downloads`, async () => {
    fetchMock.mockResolvedValue(new Response(`<html>not a video</html>`, { headers: { 'Content-Type': `text/html` } }))
    await expect(downloadVideo(request(), url, signal)).rejects.toThrow(`ai.video.invalidVideo`)
  })

  it(`reads Ark clips through the media proxy when the result host blocks CORS`, async () => {
    vi.stubGlobal(`location`, { origin: `https://md.example`, hostname: `md.example` })
    vi.stubEnv(`BASE_URL`, `/`)
    fetchMock
      .mockRejectedValueOnce(new TypeError(`Failed to fetch`))
      .mockResolvedValueOnce(new Response(`movie`, { headers: { 'Content-Type': `video/mp4` } }))
    await expect(downloadVideo(request(), url, signal)).resolves.toMatchObject({ size: 5 })
    expect(String(fetchMock.mock.calls[1][0])).toContain(`video-media?url=`)
  })

  it(`rejects unknown status payloads rather than leaving jobs pending forever`, async () => {
    replies({}, new Response(`<html>not JSON</html>`))
    await expect(queryVideo(request(), `task`, signal)).rejects.toThrow(`ai.video.invalidResponse`)
    await expect(queryVideo(request(), `task`, signal)).rejects.toThrow(`ai.video.invalidResponse`)
  })

  it(`does not retry rejected or malformed submissions or leak echoed credentials`, async () => {
    replies(new Response(apiKey, { status: 401 }), { id: apiKey })
    await expect(submitVideo(request(), signal)).rejects.toThrow(`ai.video.requestFailed`)
    await expect(submitVideo(request(), signal)).rejects.toThrow(`ai.video.invalidResponse`)
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })
})
