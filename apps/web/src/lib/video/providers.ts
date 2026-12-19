import { mediaProxyUrls } from './media-url'

export type ProviderId = 'ark'

export interface ModelPreset {
  id: string
  durations: number[]
  ratios: string[]
  resolutions: string[]
  /** Seedance 2.5/2.6 first-frame jobs only accept adaptive ratio. */
  adaptiveFrame?: boolean
}

export interface Provider {
  name: string
  endpoint: string
  models: string[]
  durations: number[]
  ratios: string[]
  resolutions: string[]
}

const ratios = [`16:9`, `9:16`, `1:1`, `4:3`, `3:4`, `21:9`]
const shortDurations = [5, 8, 10, 12, 15]
const longDurations = [5, 8, 10, 12, 15, 20, 30]

export const seedanceModels: ModelPreset[] = [
  { id: `doubao-seedance-2-6-261215`, durations: longDurations, ratios, resolutions: [`720p`, `1080p`, `4k`], adaptiveFrame: true },
  { id: `doubao-seedance-2-5-260628`, durations: longDurations, ratios, resolutions: [`720p`, `480p`, `1080p`, `4k`], adaptiveFrame: true },
  { id: `doubao-seedance-2-5-flash-261115`, durations: longDurations, ratios, resolutions: [`720p`, `480p`], adaptiveFrame: true },
  { id: `doubao-seedance-2-0-260128`, durations: shortDurations, ratios, resolutions: [`720p`, `480p`, `1080p`, `4k`] },
  { id: `doubao-seedance-2-0-fast-260128`, durations: shortDurations, ratios, resolutions: [`720p`, `480p`] },
  { id: `doubao-seedance-2-0-mini-260615`, durations: shortDurations, ratios, resolutions: [`720p`, `480p`] },
]

export function modelPreset(model: string): ModelPreset {
  return seedanceModels.find(item => item.id === model) ?? {
    id: model,
    durations: longDurations,
    ratios,
    resolutions: [`720p`, `480p`, `1080p`, `4k`],
    adaptiveFrame: /seedance-2-[56]/.test(model),
  }
}

export const providers: Record<ProviderId, Provider> = {
  ark: {
    name: `Volcengine Ark · Seedance`,
    endpoint: `https://ark.cn-beijing.volces.com/api/v3`,
    models: seedanceModels.map(item => item.id),
    durations: longDurations,
    ratios,
    resolutions: [`720p`, `480p`, `1080p`, `4k`],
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

function redact(input: VideoRequest, value: string) {
  const key = input.apiKey.trim()
  let text = value.replace(/\s+/g, ` `).trim()
  if (key)
    text = text.split(key).join(`[redacted]`).split(encodeURIComponent(key)).join(`[redacted]`)
  return text.slice(0, 300)
}

function providerError(input: VideoRequest, data: unknown, fallback: string) {
  if (!data || typeof data !== `object`)
    return fallback
  const record = data as { error?: { message?: unknown, code?: unknown }, message?: unknown, code?: unknown }
  const message = [record.error?.message, record.message, record.error?.code, record.code]
    .find(value => typeof value === `string` && value.trim())
  return typeof message === `string` ? redact(input, message) || fallback : fallback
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
  if (typeof id !== `string` || containsKey(input, id) || !/^[\w-][\w.=-]*$/.test(id))
    throw new Error(`ai.video.invalidResponse`)
  return id
}

function auth(input: VideoRequest): Record<string, string> {
  const key = input.apiKey.trim()
  if (!key)
    throw new Error(`ai.video.configRequired`)
  return { Authorization: `Bearer ${key}` }
}

async function readJson(input: VideoRequest, response: Response) {
  const data = await response.json().catch((error: unknown) => {
    if (error instanceof SyntaxError)
      throw new Error(response.ok ? `ai.video.invalidResponse` : `HTTP ${response.status}`)
    throw error
  })
  if (!response.ok)
    throw new Error(providerError(input, data, `HTTP ${response.status}`))
  if (!data || typeof data !== `object` || Array.isArray(data))
    throw new Error(`ai.video.invalidResponse`)
  return data
}

async function api(input: VideoRequest, signal: AbortSignal, path: string, body?: object) {
  signal.throwIfAborted()
  const headers = auth(input)
  if (body)
    headers[`Content-Type`] = `application/json`
  const response = await fetch(videoEndpoint(input) + path, {
    ...anonymous,
    redirect: `error`,
    signal,
    headers,
    method: body ? `POST` : `GET`,
    body: body ? JSON.stringify(body) : undefined,
  })
  return readJson(input, response)
}

function result(input: VideoRequest, id: string, status: unknown, url?: unknown, error?: unknown): VideoResult {
  switch (typeof status === `string` && status.toLowerCase()) {
    case `completed`: case `succeeded`: case `succeed`: case `success`:
      return { id, status: `succeeded`, progress: 100, url: resultUrl(input, url) }
    case `pending`: case `queued`: case `running`: case `in_progress`: case `submitted`:
    case `inqueue`: case `inprogress`: case `preparing`: case `queueing`: case `processing`:
      return { id, status: `pending` }
    case `failed`: case `fail`: case `expired`:
    case `canceled`: case `cancelled`: case `unknown`: case `incomplete`:
      return { id, status: `failed`, error: providerError(input, { error }, `ai.video.requestFailed`) }
    default:
      throw new Error(`ai.video.invalidResponse`)
  }
}

export async function submitVideo(input: VideoRequest, signal: AbortSignal): Promise<VideoResult> {
  signal.throwIfAborted()
  const { model, prompt, image, duration, resolution } = input
  const preset = modelPreset(model)
  const ratio = image && preset.adaptiveFrame ? `adaptive` : input.ratio
  const content = [
    { type: `text`, text: prompt },
    ...(image ? [{ type: `image_url`, image_url: { url: image }, role: `first_frame` }] : []),
  ]
  if (image && !/^data:image\/(?:png|jpeg|webp);base64,/i.test(image))
    httpUrl(image, `ai.video.invalidImage`)
  const data = await api(input, signal, arkPath, {
    model,
    content,
    duration: Number(duration),
    ratio,
    resolution,
  })
  return { id: taskId(input, data.id), status: `pending` }
}

export async function queryVideo(input: VideoRequest, id: string, signal: AbortSignal): Promise<VideoResult> {
  taskId(input, id)
  const data = await api(input, signal, `${arkPath}/${id}`)
  return result(input, id, data.status, data.content?.video_url, data.error)
}

export function isPrivateVideo(_input: VideoRequest, _url: string): boolean {
  return false
}

async function readVideo(url: string, signal: AbortSignal) {
  const response = await fetch(url, { ...anonymous, signal })
  if (!response.ok)
    throw new Error(`HTTP ${response.status}`)
  const blob = await response.blob()
  if (!blob.size || (blob.type && !/^(?:video\/|application\/octet-stream)/i.test(blob.type)))
    throw new Error(`ai.video.invalidVideo`)
  return blob
}

export async function downloadVideo(input: VideoRequest, url: string, signal: AbortSignal): Promise<Blob> {
  signal.throwIfAborted()
  const target = resultUrl(input, url)
  try {
    return await readVideo(target, signal)
  }
  catch (error) {
    if (signal.aborted)
      throw error
    // Ark result hosts omit CORS, so a browser fetch cannot read the bytes directly.
    for (const proxy of mediaProxyUrls(target, {
      origin: globalThis.location?.origin,
      hostname: globalThis.location?.hostname,
      base: import.meta.env.BASE_URL,
      api: import.meta.env.VITE_MD_API_URL || import.meta.env.VITE_SYNC_API_URL,
    })) {
      try {
        return await readVideo(proxy, signal)
      }
      catch (proxyError) {
        if (signal.aborted)
          throw proxyError
      }
    }
    throw error
  }
}
