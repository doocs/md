import { blobToDataUrl } from '@/lib/assets/blob'

export type ProviderId = 'ark' | 'wan' | 'siliconflow' | 'kling' | 'minimax' | 'veo' | 'custom'

export interface Provider {
  name: string
  endpoint: string
  models: string[]
  durations: number[]
  ratios: string[]
  resolutions: string[]
}

export const providers: Record<ProviderId, Provider> = {
  ark: {
    name: `Volcengine Ark · Seedance`,
    endpoint: `https://ark.cn-beijing.volces.com/api/v3`,
    models: [`doubao-seedance-2-0-260128`],
    durations: [5, 8, 10, 12, 15],
    ratios: [`16:9`, `9:16`, `1:1`, `4:3`, `3:4`, `21:9`],
    resolutions: [`720p`, `480p`, `1080p`],
  },
  wan: {
    name: `Alibaba Cloud · Wan`,
    endpoint: `https://dashscope.aliyuncs.com/api/v1`,
    models: [`wan2.7-t2v`, `wan2.6-t2v`],
    durations: [5, 10, 15],
    ratios: [`16:9`, `9:16`, `1:1`, `4:3`, `3:4`],
    resolutions: [`720P`, `1080P`],
  },
  siliconflow: {
    name: `SiliconFlow`,
    endpoint: `https://api.siliconflow.cn/v1`,
    models: [`MiniMaxAI/MiniMax-H3`],
    durations: [5, 8, 10, 15],
    ratios: [`16:9`, `9:16`, `1:1`, `4:3`, `3:4`, `21:9`],
    resolutions: [`768p`, `480p`],
  },
  kling: {
    name: `Kling AI`,
    endpoint: `https://api-singapore.klingai.com/v1`,
    models: [`kling-v2-6`],
    durations: [5, 10],
    ratios: [`16:9`, `9:16`, `1:1`],
    resolutions: [],
  },
  minimax: {
    name: `MiniMax · Hailuo`,
    endpoint: `https://api.minimax.io/v1`,
    models: [`MiniMax-Hailuo-2.3`, `MiniMax-Hailuo-02`],
    durations: [6, 10],
    ratios: [],
    resolutions: [`768P`],
  },
  veo: {
    name: `Google Gemini · Omni / Veo`,
    endpoint: `https://generativelanguage.googleapis.com/v1beta`,
    models: [`gemini-omni-1.2-flash`],
    durations: [8, 4, 6],
    ratios: [`16:9`, `9:16`],
    resolutions: [`720p`],
  },
  custom: {
    name: `OpenAI-compatible`,
    endpoint: ``,
    models: [],
    durations: [4, 8, 12],
    ratios: [`16:9`, `9:16`],
    resolutions: [`720p`],
  },
}

export interface VideoRequest {
  provider: ProviderId
  endpoint: string
  apiKey: string
  model: string
  prompt: string
  image?: string
  duration: number
  ratio: string
  resolution: string
}

export interface VideoResult {
  id: string
  status: 'pending' | 'succeeded' | 'failed'
  progress?: number
  url?: string
  error?: string
}

const anonymous = { credentials: `omit`, referrerPolicy: `no-referrer` } as const
const imageData = /^data:(image\/(?:png|jpeg|webp));base64,([a-z0-9+/]+={0,2})$/i
const arkPath = `/contents/generations/tasks`

function httpUrl(value: unknown, error: string) {
  if (typeof value === `string` && /^https?:\/\//i.test(value) && URL.canParse(value)) {
    const url = new URL(value)
    if (!url.username && !url.password)
      return url
  }
  throw new Error(error)
}

export function videoEndpoint(input: Pick<VideoRequest, 'endpoint'>) {
  const url = httpUrl(input.endpoint, `ai.video.invalidEndpoint`)
  const local = [`localhost`, `127.0.0.1`, `[::1]`].includes(url.hostname)
  if ((url.protocol !== `https:` && !local) || /[?#]/.test(url.href))
    throw new Error(`ai.video.invalidEndpoint`)
  return url.href.replace(/\/+$/, ``)
}

function containsKey(input: VideoRequest, value: string) {
  const key = input.apiKey.trim()
  return key && (value.includes(key) || value.includes(encodeURIComponent(key)))
}

function resultUrl(input: VideoRequest, value: unknown) {
  const url = httpUrl(value, `ai.video.invalidVideo`)
  // Preserve signed CDN query strings, but never persist an API credential.
  const credential = /^(?:key|api[_-]?key|x-goog-api-key|access_token|authorization)$/i
  if (containsKey(input, url.href) || [...url.searchParams].some(([name, value]) => credential.test(name) || containsKey(input, value)))
    throw new Error(`ai.video.invalidVideo`)
  return url.href
}

function taskId(input: VideoRequest, id: unknown) {
  if (typeof id !== `string` || containsKey(input, id))
    throw new Error(`ai.video.invalidResponse`)
  const valid = input.provider === `veo` && !isOmni(input)
    ? /^(?:models\/[\w-][\w.-]*\/)?operations\/[\w-][\w.-]*$/
    : /^[\w-][\w.=-]*$/
  if (!valid.test(id))
    throw new Error(`ai.video.invalidResponse`)
  return id
}

function auth(input: VideoRequest): Record<string, string> {
  const key = input.apiKey.trim()
  if (!key)
    throw new Error(`ai.video.configRequired`)
  return input.provider === `veo` ? { 'x-goog-api-key': key } : { Authorization: `Bearer ${key}` }
}

async function readJson(response: Response) {
  if (!response.ok)
    throw new Error(`HTTP ${response.status}`)
  const data = await response.json().catch((error: unknown) => {
    if (error instanceof SyntaxError)
      throw new Error(`ai.video.invalidResponse`)
    throw error
  })
  if (!data || typeof data !== `object` || Array.isArray(data))
    throw new Error(`ai.video.invalidResponse`)
  return data
}

async function api(input: VideoRequest, signal: AbortSignal, path: string, body?: object) {
  signal.throwIfAborted()
  const headers = auth(input)
  if (body && !(body instanceof FormData))
    headers[`Content-Type`] = `application/json`
  if (body && input.provider === `wan`)
    headers[`X-DashScope-Async`] = `enable`
  const response = await fetch(videoEndpoint(input) + path, {
    ...anonymous,
    redirect: `error`,
    signal,
    headers,
    method: body ? `POST` : `GET`,
    body: body instanceof FormData ? body : JSON.stringify(body),
  })
  const data = await readJson(response)
  if ((input.provider === `minimax` && data.base_resp && data.base_resp.status_code !== 0)
    || (input.provider === `kling` && data.code && data.code !== `0`)) {
    throw new Error(`ai.video.requestFailed`)
  }
  return data
}

function decodeBlob(data: string, type: string) {
  const bytes = atob(data)
  const buffer = new Uint8Array(bytes.length)
  for (let i = 0; i < bytes.length; ++i)
    buffer[i] = bytes.charCodeAt(i)
  return new Blob([buffer], { type })
}

async function getImage(image: string, signal: AbortSignal) {
  const match = imageData.exec(image)
  if (match)
    return decodeBlob(match[2], match[1])
  try {
    const response = await fetch(image, { ...anonymous, signal })
    if (response.ok) {
      const blob = await response.blob()
      if (blob.size && /^image\/(?:png|jpeg|webp)$/i.test(blob.type))
        return blob
    }
  }
  catch {
    signal.throwIfAborted()
  }
  // A CORS failure here precedes the billable POST, so it isn't an interrupted submission.
  throw new Error(`ai.video.invalidImage`)
}

function klingPath(input: VideoRequest) {
  return input.image ? `/videos/image2video` : `/videos/text2video`
}

function isOmni(input: VideoRequest) {
  return input.model.startsWith(`gemini-omni-`)
}

const wanSizes: Record<string, string[]> = {
  '16:9': [`1280*720`, `1920*1080`],
  '9:16': [`720*1280`, `1080*1920`],
  '1:1': [`960*960`, `1440*1440`],
  '4:3': [`1088*832`, `1632*1248`],
  '3:4': [`832*1088`, `1248*1632`],
}

export async function submitVideo(input: VideoRequest, signal: AbortSignal): Promise<VideoResult> {
  signal.throwIfAborted()
  const { provider, model, prompt, image, duration, ratio, resolution } = input
  const post = (path: string, body: object) => api(input, signal, path, body)
  const frame = image && imageData.exec(image)
  if (image && !frame)
    httpUrl(image, `ai.video.invalidImage`)

  switch (provider) {
    case `ark`: {
      const content = [
        { type: `text`, text: prompt },
        ...(image ? [{ type: `image_url`, image_url: { url: image }, role: `first_frame` }] : []),
      ]
      const data = await post(arkPath, { model, content, duration, ratio, resolution })
      return { id: taskId(input, data.id), status: `pending` }
    }
    case `wan`: {
      const legacy = model.startsWith(`wan2.6-`)
      const frame = legacy ? { img_url: image } : { media: [{ type: `first_frame`, url: image }] }
      const dimensions = legacy && !image
        ? { size: wanSizes[ratio][resolution === `1080P` ? 1 : 0] }
        : { resolution, ratio: image ? undefined : ratio }
      const data = await post(`/services/aigc/video-generation/video-synthesis`, {
        model: model.replace(/-(?:t2v|i2v)$/, image ? `-i2v` : `-t2v`),
        input: { prompt, ...(image && frame) },
        parameters: { duration, ...dimensions },
      })
      return { id: taskId(input, data.output?.task_id), status: `pending` }
    }
    case `siliconflow`: {
      if (frame)
        throw new Error(`ai.video.publicImageRequired`)
      const data = await post(`/video/submit`, {
        model, prompt, duration, ratio, resolution,
        images: image ? [{ url: image, role: `first_frame` }] : undefined,
      })
      return { id: taskId(input, data.requestId), status: `pending` }
    }
    case `kling`: {
      const data = await post(klingPath(input), {
        model_name: model,
        prompt,
        mode: `std`,
        duration: String(duration),
        ...(image ? { image: frame ? frame[2] : image } : { aspect_ratio: ratio }),
      })
      return { id: taskId(input, data.data?.task_id), status: `pending` }
    }
    case `minimax`: {
      const data = await post(`/video_generation`, { model, prompt, duration, resolution, first_frame_image: image || undefined })
      return { id: taskId(input, data.task_id), status: `pending` }
    }
    case `veo`: {
      const source = image && !frame ? imageData.exec(await blobToDataUrl(await getImage(image, signal))) : frame
      const inlineData = source ? { mimeType: source[1], data: source[2] } : undefined
      if (isOmni(input)) {
        const data = await post(`/interactions`, {
          model,
          input: inlineData ? [{ type: `image`, mime_type: inlineData.mimeType, data: inlineData.data }, { type: `text`, text: prompt }] : prompt,
          background: true,
          response_format: { type: `video`, duration: `${duration}s`, resolution, aspect_ratio: ratio, delivery: `uri` },
        })
        return omniResult(input, taskId(input, data.id), data)
      }
      const data = await post(`/models/${encodeURIComponent(model)}:predictLongRunning`, {
        instances: [{ prompt, image: inlineData ? { inlineData } : undefined }],
        parameters: { durationSeconds: duration, aspectRatio: ratio, resolution },
      })
      return { id: taskId(input, data.name), status: `pending` }
    }
    case `custom`: {
      const body = new FormData()
      body.set(`model`, model)
      body.set(`prompt`, prompt)
      body.set(`seconds`, String(duration))
      body.set(`size`, ratio === `9:16` ? `720x1280` : `1280x720`)
      if (image) {
        const file = await getImage(image, signal)
        body.set(`input_reference`, file, `frame.${file.type.split(`/`)[1]}`)
      }
      const data = await post(`/videos`, body)
      return customResult(input, taskId(input, data.id), { status: `queued`, ...data })
    }
  }
}

function result(input: VideoRequest, id: string, status: unknown, url?: unknown, progress?: number): VideoResult {
  switch (typeof status === `string` && status.toLowerCase()) {
    case `completed`: case `succeeded`: case `succeed`: case `success`:
      return { id, status: `succeeded`, progress: 100, url: resultUrl(input, url) }
    case `pending`: case `queued`: case `running`: case `in_progress`: case `submitted`:
    case `inqueue`: case `inprogress`: case `preparing`: case `queueing`: case `processing`:
      return { id, status: `pending`, progress: typeof progress === `number` && progress >= 0 && progress <= 100 ? progress : undefined }
    case `failed`: case `fail`: case `expired`:
    case `canceled`: case `cancelled`: case `unknown`: case `incomplete`:
      return { id, status: `failed`, error: `ai.video.requestFailed` }
    default:
      throw new Error(`ai.video.invalidResponse`)
  }
}

interface Interaction {
  status: string
  steps?: { type: string, content?: { type: string, data?: string, uri?: string }[] }[]
}

function omniVideo(data: Interaction) {
  return data.steps?.find(step => step.type === `model_output`)?.content?.find(item => item.type === `video`)
}

function omniResult(input: VideoRequest, id: string, data: Interaction) {
  const video = omniVideo(data)
  // Polling can return inline bytes even with delivery=uri. Store only the authenticated resource.
  return result(input, id, data.status, video?.uri || (video?.data && `${videoEndpoint(input)}/interactions/${id}`))
}

function customResult(input: VideoRequest, id: string, data: { status: string, url?: string, progress?: number }) {
  return result(input, id, data.status, data.url ?? `${videoEndpoint(input)}/videos/${id}/content`, data.progress)
}

export async function queryVideo(input: VideoRequest, id: string, signal: AbortSignal): Promise<VideoResult> {
  taskId(input, id)
  const get = (path: string) => api(input, signal, path)
  switch (input.provider) {
    case `ark`: {
      const data = await get(`${arkPath}/${id}`)
      return result(input, id, data.status, data.content?.video_url)
    }
    case `wan`: {
      const { output } = await get(`/tasks/${id}`)
      return result(input, id, output?.task_status, output?.video_url)
    }
    case `siliconflow`: {
      const data = await api(input, signal, `/video/status`, { requestId: id })
      return result(input, id, data.status, data.results?.videos?.[0]?.url)
    }
    case `kling`: {
      const { data } = await get(`${klingPath(input)}/${id}`)
      return result(input, id, data?.task_status, data?.task_result?.videos?.[0]?.url)
    }
    case `minimax`: {
      const data = await get(`/query/video_generation?task_id=${id}`)
      if (data.status !== `Success`)
        return result(input, id, data.status)
      const { file } = await get(`/files/retrieve?file_id=${taskId(input, data.file_id)}`)
      return result(input, id, data.status, file?.download_url)
    }
    case `veo`: {
      if (isOmni(input))
        return omniResult(input, id, await get(`/interactions/${id}`))
      const data = await get(`/${id}`)
      if (data.error)
        return result(input, id, `failed`)
      if (data.done === false || (!data.done && data.name === id))
        return { id, status: `pending` }
      const video = data.response?.generateVideoResponse
      return result(input, id, video?.raiMediaFilteredCount ? `failed` : `succeeded`, video?.generatedSamples?.[0]?.video?.uri)
    }
    case `custom`:
      return customResult(input, id, await get(`/videos/${id}`))
  }
}

export function isPrivateVideo(input: VideoRequest, url: string): boolean {
  try {
    const base = `${videoEndpoint(input)}/`
    const target = resultUrl(input, url)
    if (!target.startsWith(base))
      return false
    const resource = target.slice(base.length)
    return (input.provider === `veo` && /^(?:files\/[\w-]+:download(?:\?alt=media)?|interactions\/[\w-][\w.=-]*)$/.test(resource))
      || (input.provider === `custom` && /^videos\/[\w-][\w.=-]*\/content$/.test(resource))
  }
  catch {
    return false
  }
}

export async function downloadVideo(input: VideoRequest, url: string, signal: AbortSignal): Promise<Blob> {
  signal.throwIfAborted()
  const target = resultUrl(input, url)
  const authenticated = isPrivateVideo(input, target)
  const response = await fetch(target, {
    ...anonymous,
    signal,
    ...(authenticated && { headers: auth(input), redirect: `error` }),
  })
  if (!response.ok)
    throw new Error(`HTTP ${response.status}`)
  if (authenticated && input.provider === `veo` && target.startsWith(`${videoEndpoint(input)}/interactions/`)) {
    const video = omniVideo(await readJson(response))
    if (!video?.data)
      throw new Error(`ai.video.invalidVideo`)
    return decodeBlob(video.data, `video/mp4`)
  }
  const blob = await response.blob()
  if (!blob.size || (blob.type && !/^(?:video\/|application\/octet-stream)/i.test(blob.type)))
    throw new Error(`ai.video.invalidVideo`)
  return blob
}
