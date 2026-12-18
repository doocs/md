import type { ProviderId, VideoRequest } from './providers'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { downloadVideo, isPrivateVideo, providers, queryVideo, submitVideo } from './providers'

vi.mock(`@/lib/assets/blob`, () => ({
  blobToDataUrl: async (blob: Blob) => `data:${blob.type};base64,${btoa(await blob.text())}`,
}))

const fetchMock = vi.fn<typeof fetch>()
const signal = new AbortController().signal
const apiKey = `test-credential`
const image = `data:image/png;base64,ZnJhbWU=`
const remote = `https://cdn.example.org/frame.png`
const url = `https://cdn.example.org/movie.mp4?Expires=42&Signature=a%2Fb`
const prompt = `A train crosses a bridge`
const video = () => new Response(`movie`, { headers: { 'Content-Type': `video/mp4` } })

function request(provider: ProviderId, overrides?: Partial<VideoRequest>): VideoRequest {
  const preset = providers[provider]
  return {
    provider, apiKey, prompt,
    endpoint: preset.endpoint || `https://gateway.example.org/v1`,
    model: preset.models[0] ?? `gateway-model`,
    duration: preset.durations[0],
    resolution: preset.resolutions[0] ?? ``,
    ratio: preset.ratios[0] ?? ``,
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

describe(`video service protocols`, () => {
  it(`submits Ark structured content, then reads the first completed video`, async () => {
    const input = request(`ark`, { image })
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

  it(`switches Wan models and dimensions without resubmitting when polling`, async () => {
    const input = request(`wan`, { ratio: `9:16`, resolution: `1080P` })
    const task = { output: { task_id: `task`, task_status: `PENDING` } }
    replies(task, task, { output: { task_status: `SUCCEEDED`, video_url: url } })
    expect((await submitVideo(input, signal)).id).toBe(`task`)
    expect(fetchMock.mock.calls[0][0]).toBe(`${input.endpoint}/services/aigc/video-generation/video-synthesis`)
    expect(fetchMock.mock.calls[0][1]?.headers).toMatchObject({ 'X-DashScope-Async': `enable` })
    expect(jsonBody()).toEqual({ model: `wan2.7-t2v`, input: { prompt }, parameters: { resolution: `1080P`, ratio: `9:16`, duration: 5 } })
    await submitVideo({ ...input, image }, signal)
    expect(jsonBody(1)).toEqual({
      model: `wan2.7-i2v`, input: { prompt, media: [{ type: `first_frame`, url: image }] }, parameters: { resolution: `1080P`, duration: 5 },
    })
    expect((await queryVideo(input, `task`, signal)).url).toBe(url)
    expect(fetchMock.mock.calls[2][0]).toBe(`${input.endpoint}/tasks/task`)
  })

  it(`uses the legacy Wan 2.6 size and img_url contract`, async () => {
    const input = request(`wan`, { model: `wan2.6-t2v`, ratio: `9:16`, resolution: `1080P` })
    const task = { output: { task_id: `task` } }
    replies(task, task)
    await submitVideo(input, signal)
    expect(jsonBody()).toEqual({ model: `wan2.6-t2v`, input: { prompt }, parameters: { size: `1080*1920`, duration: 5 } })
    await submitVideo({ ...input, image }, signal)
    expect(jsonBody(1)).toEqual({ model: `wan2.6-i2v`, input: { prompt, img_url: image }, parameters: { resolution: `1080P`, duration: 5 } })
  })

  it(`uses SiliconFlow H3 first-frame URLs and POST status`, async () => {
    const input = request(`siliconflow`, { image: remote })
    await expect(submitVideo({ ...input, image }, signal)).rejects.toThrow(`ai.video.publicImageRequired`)
    expect(fetchMock).not.toHaveBeenCalled()
    replies({ requestId: `task` }, { status: `InQueue` }, { status: `Succeed`, results: { videos: [{ url }] } })
    expect((await submitVideo(input, signal)).id).toBe(`task`)
    expect(jsonBody()).toEqual({
      model: `MiniMaxAI/MiniMax-H3`, prompt, duration: 5, ratio: `16:9`, resolution: `768p`,
      images: [{ url: remote, role: `first_frame` }],
    })
    expect((await queryVideo(input, `task`, signal)).status).toBe(`pending`)
    expect(fetchMock.mock.calls[1][0]).toBe(`${input.endpoint}/video/status`)
    expect(jsonBody(1)).toEqual({ requestId: `task` })
    expect((await queryVideo(input, `task`, signal)).url).toBe(url)
  })

  it(`passes through Kling JWTs, strips data prefixes, and resumes by image presence`, async () => {
    const input = request(`kling`, { apiKey: `signed.jwt.value` })
    const created = { code: 0, data: { task_id: `task` } }
    replies(created, created, { code: 0, data: { task_status: `succeed`, task_result: { videos: [{ url }] } } })
    await submitVideo(input, signal)
    expect(fetchMock.mock.calls[0][0]).toBe(`${input.endpoint}/videos/text2video`)
    expect(fetchMock.mock.calls[0][1]?.headers).toMatchObject({ Authorization: `Bearer signed.jwt.value` })
    expect(jsonBody()).toMatchObject({ aspect_ratio: `16:9`, duration: `5`, model_name: input.model })
    expect((await submitVideo({ ...input, image }, signal)).id).toBe(`task`)
    expect(jsonBody(1)).toEqual({ image: `ZnJhbWU=`, prompt, duration: `5`, model_name: input.model, mode: `std` })
    expect((await queryVideo({ ...input, image: `attached` }, `task`, signal)).url).toBe(url)
    expect(fetchMock.mock.calls[2][0]).toBe(`${input.endpoint}/videos/image2video/task`)
  })

  it(`retrieves MiniMax file metadata only after generation succeeds`, async () => {
    const input = request(`minimax`, { image })
    replies({ task_id: `42`, base_resp: { status_code: 0 } }, { status: `Queueing` }, { status: `Success`, file_id: `123` }, { file: { download_url: url } })
    expect((await submitVideo(input, signal)).id).toBe(`42`)
    expect(jsonBody()).toEqual({ model: input.model, first_frame_image: image, duration: 6, resolution: `768P`, prompt })
    expect((await queryVideo(input, `42`, signal)).status).toBe(`pending`)
    expect((await queryVideo(input, `42`, signal)).url).toBe(url)
    expect(fetchMock.mock.calls.map(([path]) => path)).toEqual([
      `${input.endpoint}/video_generation`,
      `${input.endpoint}/query/video_generation?task_id=42`,
      `${input.endpoint}/query/video_generation?task_id=42`,
      `${input.endpoint}/files/retrieve?file_id=123`,
    ])
  })

  it(`uses Gemini interactions for Omni and never serializes inline video data`, async () => {
    const input = request(`veo`, { image: remote })
    const complete = { status: `completed`, steps: [{ type: `model_output`, content: [{ type: `video`, data: btoa(`movie`) }] }] }
    replies(new Response(`frame`, { headers: { 'Content-Type': `image/png` } }), { id: `v1_test`, status: `in_progress` }, complete, complete)
    const { id } = await submitVideo(input, signal)
    expect(fetchMock.mock.calls[0]).toEqual([remote, { credentials: `omit`, referrerPolicy: `no-referrer`, signal }])
    expect(jsonBody(1)).toEqual({
      model: input.model,
      input: [{ type: `image`, mime_type: `image/png`, data: `ZnJhbWU=` }, { type: `text`, text: prompt }],
      background: true,
      response_format: { type: `video`, delivery: `uri`, duration: `8s`, aspect_ratio: `16:9`, resolution: `720p` },
    })
    const result = await queryVideo(input, id, signal)
    const resource = `${input.endpoint}/interactions/v1_test`
    expect(result).toEqual({ id, status: `succeeded`, progress: 100, url: resource })
    expect(isPrivateVideo(input, resource)).toBe(true)
    expect(await (await downloadVideo(input, resource, signal)).text()).toBe(`movie`)
  })

  it(`supports Veo long-running operations and authenticated file downloads`, async () => {
    const input = request(`veo`, { model: `veo-3.1-generate-preview`, image })
    const name = `models/${input.model}/operations/task`
    const uri = `${input.endpoint}/files/clip:download?alt=media`
    replies({ name }, { name, done: false }, { done: true, response: { generateVideoResponse: { generatedSamples: [{ video: { uri } }] } } }, video())
    expect((await submitVideo(input, signal)).id).toBe(name)
    expect(fetchMock.mock.calls[0][0]).toBe(`${input.endpoint}/models/${input.model}:predictLongRunning`)
    expect(jsonBody().instances[0]).toEqual({ prompt, image: { inlineData: { mimeType: `image/png`, data: `ZnJhbWU=` } } })
    expect((await queryVideo(input, name, signal)).status).toBe(`pending`)
    expect(fetchMock.mock.calls[1][0]).toBe(`${input.endpoint}/${name}`)
    expect((await queryVideo(input, name, signal)).url).toBe(uri)
    expect(isPrivateVideo(input, uri)).toBe(true)
    expect((await downloadVideo(input, uri, signal)).type).toBe(`video/mp4`)
    expect(fetchMock.mock.calls[3][1]).toMatchObject({ headers: { 'x-goog-api-key': apiKey }, redirect: `error`, signal })
  })

  it(`submits multipart OpenAI-compatible video and downloads /content privately`, async () => {
    const input = request(`custom`, { image, ratio: `9:16` })
    replies({ id: `video_1`, status: `queued` }, { status: `in_progress`, progress: 42 }, { status: `completed` }, video())
    const { id } = await submitVideo(input, signal)
    const [path, init] = fetchMock.mock.calls[0]
    expect(path).toBe(`${input.endpoint}/videos`)
    expect(init?.headers).toEqual({ Authorization: `Bearer ${apiKey}` })
    const form = init?.body as FormData
    expect(Object.fromEntries(form)).toMatchObject({ prompt, model: input.model, size: `720x1280`, seconds: `4` })
    expect(await (form.get(`input_reference`) as File).text()).toBe(`frame`)
    expect((await queryVideo(input, id, signal)).progress).toBe(42)
    const content = `${input.endpoint}/videos/video_1/content`
    expect((await queryVideo(input, id, signal)).url).toBe(content)
    expect(isPrivateVideo({ ...input, apiKey: `` }, content)).toBe(true)
    await downloadVideo(input, content, signal)
    expect(fetchMock.mock.calls[3][1]).toMatchObject({ headers: { Authorization: `Bearer ${apiKey}` }, redirect: `error` })
  })
})

describe(`video response boundaries`, () => {
  it.each([
    [`ark`, { status: `expired` }],
    [`wan`, { output: { task_status: `UNKNOWN` } }],
    [`siliconflow`, { status: `Failed`, reason: apiKey }],
    [`kling`, { data: { task_status: `failed` } }],
    [`minimax`, { status: `Fail` }],
    [`veo`, { status: `failed`, error: { message: apiKey } }],
    [`custom`, { status: `failed`, error: { message: apiKey } }],
  ] as const)(`returns a terminal %s failure without persisting server text`, async (provider, response) => {
    replies(response)
    expect(await queryVideo(request(provider), `task`, signal)).toEqual({ id: `task`, status: `failed`, error: `ai.video.requestFailed` })
  })

  it.each([`javascript:alert(1)`, `blob:https://example.org/abc`, `https://x:y@example.org/`, `${url}&key=abc`, `${url}&debug=${apiKey}`])(`rejects unsafe result %s`, async (unsafe) => {
    replies({ status: `succeeded`, content: { video_url: unsafe } })
    await expect(queryVideo(request(`ark`), `task`, signal)).rejects.toThrow(`ai.video.invalidVideo`)
  })

  it.each([
    [`veo`, `https://generativelanguage.googleapis.com.evil.test/v1beta/files/clip:download?alt=media`],
    [`veo`, `https://generativelanguage.googleapis.com/v1beta/files/clip:download?redirect=1`],
    [`custom`, `https://gateway.example.org/v1/other/videos/clip/content`],
    [`custom`, url],
    [`ark`, url],
  ] as const)(`does not authenticate unrelated %s download %s`, async (provider, target) => {
    replies(video())
    const input = request(provider)
    expect(isPrivateVideo(input, target)).toBe(false)
    await downloadVideo(input, target, signal)
    expect(fetchMock.mock.calls[0]).toEqual([target, { credentials: `omit`, referrerPolicy: `no-referrer`, signal }])
  })

  it(`rejects invalid inputs and cancelled work before contacting a service`, async () => {
    await expect(submitVideo(request(`ark`, { endpoint: `http://insecure.example` }), signal)).rejects.toThrow(`ai.video.invalidEndpoint`)
    await expect(submitVideo(request(`custom`, { image: `file:///tmp/image` }), signal)).rejects.toThrow(`ai.video.invalidImage`)
    await expect(queryVideo(request(`veo`), `../other`, signal)).rejects.toThrow(`ai.video.invalidResponse`)
    await expect(submitVideo(request(`wan`), AbortSignal.abort())).rejects.toMatchObject({ name: `AbortError` })
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it(`does not submit after a failed reference download or accept non-video responses`, async () => {
    fetchMock.mockRejectedValueOnce(new TypeError(`Failed to fetch`))
    const input = request(`custom`, { image: remote })
    await expect(submitVideo(input, signal)).rejects.toThrow(`ai.video.invalidImage`)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    replies(new Response(`<html>not a video</html>`, { headers: { 'Content-Type': `text/html` } }))
    await expect(downloadVideo(input, url, signal)).rejects.toThrow(`ai.video.invalidVideo`)
  })

  it(`rejects unknown status payloads rather than leaving jobs pending forever`, async () => {
    replies({}, new Response(`<html>not JSON</html>`))
    await expect(queryVideo(request(`custom`), `task`, signal)).rejects.toThrow(`ai.video.invalidResponse`)
    await expect(queryVideo(request(`ark`), `task`, signal)).rejects.toThrow(`ai.video.invalidResponse`)
  })

  it(`does not retry rejected or malformed submissions or leak echoed credentials`, async () => {
    replies(new Response(apiKey, { status: 401 }), { code: 123, message: apiKey }, { base_resp: { status_code: 1 } }, { id: apiKey })
    await expect(submitVideo(request(`ark`), signal)).rejects.toThrow(`HTTP 401`)
    await expect(submitVideo(request(`kling`), signal)).rejects.toThrow(`ai.video.requestFailed`)
    await expect(submitVideo(request(`minimax`), signal)).rejects.toThrow(`ai.video.requestFailed`)
    await expect(submitVideo(request(`ark`), signal)).rejects.toThrow(`ai.video.invalidResponse`)
    expect(fetchMock).toHaveBeenCalledTimes(4)
  })
})
