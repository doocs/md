import { buildAIHeaders, resolveEndpointUrl } from '@/composables/useAIFetch'

export interface LabeledValue {
  value: string
  labelKey: string
}

const SQUARE_SIZE = `1024x1024`
const GPT_IMAGE_SIZES = [SQUARE_SIZE, `1536x1024`, `1024x1536`] as const
const DALLE3_SIZES = [SQUARE_SIZE, `1792x1024`, `1024x1792`] as const
const DALLE2_SIZES = [`256x256`, `512x512`, SQUARE_SIZE] as const
const GPT_IMAGE_QUALITIES = [`auto`, `low`, `medium`, `high`, `xhigh`, `max`] as const

const SQUARE_SIZE_OPTIONS: LabeledValue[] = [
  { value: SQUARE_SIZE, labelKey: `ai.imageConfig.sizeSquare` },
]

const GPT_IMAGE_SIZE_OPTIONS: LabeledValue[] = [
  { value: SQUARE_SIZE, labelKey: `ai.imageConfig.sizeSquare` },
  { value: `1536x1024`, labelKey: `ai.imageConfig.sizeGptLandscape` },
  { value: `1024x1536`, labelKey: `ai.imageConfig.sizeGptPortrait` },
]

const DALLE3_SIZE_OPTIONS: LabeledValue[] = [
  { value: SQUARE_SIZE, labelKey: `ai.imageConfig.sizeSquare` },
  { value: `1792x1024`, labelKey: `ai.imageConfig.sizeLandscape` },
  { value: `1024x1792`, labelKey: `ai.imageConfig.sizePortrait` },
]

const DALLE2_SIZE_OPTIONS: LabeledValue[] = [
  { value: `256x256`, labelKey: `` },
  { value: `512x512`, labelKey: `` },
  { value: SQUARE_SIZE, labelKey: `ai.imageConfig.sizeSquare` },
]

const GPT_IMAGE_QUALITY_OPTIONS: LabeledValue[] = [
  { value: `auto`, labelKey: `ai.imageConfig.qualityAuto` },
  { value: `low`, labelKey: `ai.imageConfig.qualityLow` },
  { value: `medium`, labelKey: `ai.imageConfig.qualityMedium` },
  { value: `high`, labelKey: `ai.imageConfig.qualityHigh` },
  { value: `xhigh`, labelKey: `ai.imageConfig.qualityExtraHigh` },
  { value: `max`, labelKey: `ai.imageConfig.qualityMax` },
]

const DALLE3_QUALITY_OPTIONS: LabeledValue[] = [
  { value: `standard`, labelKey: `ai.imageConfig.qualityStandard` },
  { value: `hd`, labelKey: `ai.imageConfig.qualityHd` },
]

export interface ImageGenerationInput {
  model: string
  prompt: string
  size: string
  quality: string
  style: string
  n?: number
}

type ImageFamily = `gpt-image` | `dalle-3` | `dalle-2` | `other`

function includesValue(values: readonly string[], value: string): boolean {
  return values.includes(value)
}

export function imageModelFamily(model: string): ImageFamily {
  if (/gpt-image|chatgpt-image/i.test(model))
    return `gpt-image`
  if (/dall-e-2|dalle-2/i.test(model))
    return `dalle-2`
  if (/dall-e|dalle/i.test(model))
    return `dalle-3`
  return `other`
}

export function imageSizeOptions(model: string): LabeledValue[] {
  switch (imageModelFamily(model)) {
    case `gpt-image`:
      return GPT_IMAGE_SIZE_OPTIONS
    case `dalle-2`:
      return DALLE2_SIZE_OPTIONS
    case `dalle-3`:
      return DALLE3_SIZE_OPTIONS
    default:
      return SQUARE_SIZE_OPTIONS
  }
}

export function imageQualityOptions(model: string): LabeledValue[] {
  const family = imageModelFamily(model)
  if (family === `gpt-image`)
    return GPT_IMAGE_QUALITY_OPTIONS
  if (family === `dalle-3`)
    return DALLE3_QUALITY_OPTIONS
  return []
}

export function supportsImageStyle(model: string): boolean {
  return imageModelFamily(model) === `dalle-3`
}

export function normalizeImageSize(model: string, size: string): string {
  const family = imageModelFamily(model)
  if (family === `gpt-image`) {
    if (size === `1792x1024`)
      return `1536x1024`
    if (size === `1024x1792`)
      return `1024x1536`
    return includesValue(GPT_IMAGE_SIZES, size) ? size : SQUARE_SIZE
  }
  if (family === `dalle-2`)
    return includesValue(DALLE2_SIZES, size) ? size : SQUARE_SIZE
  if (family === `dalle-3`) {
    if (size === `1536x1024`)
      return `1792x1024`
    if (size === `1024x1536`)
      return `1024x1792`
    return includesValue(DALLE3_SIZES, size) ? size : SQUARE_SIZE
  }
  return SQUARE_SIZE
}

export function normalizeImageQuality(model: string, quality: string): string | undefined {
  const family = imageModelFamily(model)
  if (family === `gpt-image`) {
    if (quality === `standard`)
      return `auto`
    if (quality === `hd`)
      return `high`
    return includesValue(GPT_IMAGE_QUALITIES, quality) ? quality : `auto`
  }
  if (family === `dalle-3`) {
    if (quality === `hd` || quality === `high` || quality === `xhigh` || quality === `max`)
      return `hd`
    return `standard`
  }
  return undefined
}

/** Snap persisted size and quality onto values the selected model accepts. */
export function alignImageControls(model: string, size: string, quality: string): { size: string, quality: string } {
  return {
    size: normalizeImageSize(model, size),
    quality: normalizeImageQuality(model, quality) ?? quality,
  }
}

export function buildImageGenerationBody(input: ImageGenerationInput): Record<string, unknown> {
  const body: Record<string, unknown> = {
    model: input.model,
    prompt: input.prompt,
    n: input.n ?? 1,
    size: normalizeImageSize(input.model, input.size),
  }
  const quality = normalizeImageQuality(input.model, input.quality)
  if (quality)
    body.quality = quality
  if (supportsImageStyle(input.model))
    body.style = input.style === `vivid` ? `vivid` : `natural`
  return body
}

type ImageService = Omit<ImageGenerationInput, 'prompt'> & { endpoint: string, apiKey: string, type: string }

export async function generateAIImage(config: ImageService, prompt: string, signal: AbortSignal): Promise<string> {
  const { endpoint, apiKey, type, model, size, quality, style } = config
  const res = await fetch(resolveEndpointUrl(endpoint, `image`), {
    method: `POST`,
    headers: buildAIHeaders(apiKey, type),
    body: JSON.stringify(buildImageGenerationBody({ model, size, quality, style, prompt: prompt.trim() })),
    signal,
  })
  if (!res.ok)
    throw new Error(`${res.status}: ${await res.text()}`)
  const result = (await res.json())?.data?.[0]
  const source = result?.url || result?.b64_json
  if (typeof source !== `string` || !source)
    throw new Error(`ai.image.noValidData`)
  return source.startsWith(`data:`) || source.startsWith(`http`) ? source : `data:image/png;base64,${source}`
}
