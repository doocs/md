import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  alignImageControls,
  buildImageGenerationBody,
  generateAIImage,
  imageQualityOptions,
  imageSizeOptions,
  supportsImageStyle,
} from './ai-image-request'

describe(`generateAIImage`, () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it(`normalizes frames and keeps credentials out of the payload`, async () => {
    const config = {
      endpoint: `https://images.example/v1`, model: `model`, apiKey: `private`, type: `custom`,
      quality: `standard`, style: `natural`, size: `1024x1024`,
    }
    const request = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json({ data: [{ b64_json: `YWJj` }] }))
      .mockResolvedValueOnce(Response.json({ data: [{ url: `https://cdn.example/frame.jpg` }] }))
      .mockResolvedValueOnce(Response.json({ data: [{}] }))
    vi.stubGlobal(`fetch`, request)
    const signal = new AbortController().signal
    await expect(generateAIImage(config, `first`, signal)).resolves.toBe(`data:image/png;base64,YWJj`)
    expect(request.mock.calls[0]).toEqual([`${config.endpoint}/images/generations`, expect.objectContaining({
      signal,
      body: JSON.stringify({ model: `model`, prompt: `first`, n: 1, size: `1024x1024` }),
      headers: expect.objectContaining({ Authorization: `Bearer private` }),
    })])
    await expect(generateAIImage(config, `second`, signal)).resolves.toBe(`https://cdn.example/frame.jpg`)
    await expect(generateAIImage(config, `third`, signal)).rejects.toThrow(`ai.image.noValidData`)
  })
})

describe(`buildImageGenerationBody`, () => {
  it(`sends GPT Image sizes and quality, and drops DALL-E style`, () => {
    expect(buildImageGenerationBody({
      model: `gpt-image-2.6-sunburst`,
      prompt: `a red kite`,
      size: `1792x1024`,
      quality: `standard`,
      style: `vivid`,
    })).toEqual({
      model: `gpt-image-2.6-sunburst`,
      prompt: `a red kite`,
      n: 1,
      size: `1536x1024`,
      quality: `auto`,
    })
  })

  it(`keeps a supported GPT Image size and maps HD to high`, () => {
    expect(buildImageGenerationBody({
      model: `gpt-image-2.6-flare`,
      prompt: `a blue door`,
      size: `1024x1536`,
      quality: `hd`,
      style: `natural`,
    })).toMatchObject({
      size: `1024x1536`,
      quality: `high`,
    })
  })

  it(`keeps DALL-E 3 quality and style for a custom endpoint`, () => {
    expect(buildImageGenerationBody({
      model: `dall-e-3`,
      prompt: `a lake`,
      size: `1536x1024`,
      quality: `high`,
      style: `vivid`,
    })).toEqual({
      model: `dall-e-3`,
      prompt: `a lake`,
      n: 1,
      size: `1792x1024`,
      quality: `hd`,
      style: `vivid`,
    })
  })

  it(`omits quality and style for DALL-E 2`, () => {
    expect(buildImageGenerationBody({
      model: `dall-e-2`,
      prompt: `a cup`,
      size: `512x512`,
      quality: `hd`,
      style: `vivid`,
    })).toEqual({
      model: `dall-e-2`,
      prompt: `a cup`,
      n: 1,
      size: `512x512`,
    })
  })

  it(`sends a square size for models outside the OpenAI image families`, () => {
    expect(buildImageGenerationBody({
      model: `Kwai-Kolors/Kolors`,
      prompt: `a hill`,
      size: `1792x1024`,
      quality: `standard`,
      style: `natural`,
    })).toEqual({
      model: `Kwai-Kolors/Kolors`,
      prompt: `a hill`,
      n: 1,
      size: `1024x1024`,
    })
  })
})

describe(`alignImageControls`, () => {
  it(`moves a saved DALL-E landscape size onto the GPT Image equivalent`, () => {
    expect(alignImageControls(`gpt-image-2.6-sunburst`, `1024x1792`, `hd`)).toEqual({
      size: `1024x1536`,
      quality: `high`,
    })
  })

  it(`moves a non-OpenAI model off a DALL-E size`, () => {
    expect(alignImageControls(`ideogram-v3`, `1536x1024`, `standard`)).toEqual({
      size: `1024x1024`,
      quality: `standard`,
    })
  })
})

describe(`image option lists`, () => {
  it(`offers GPT Image sizes and quality for the current OpenAI models`, () => {
    expect(imageSizeOptions(`gpt-image-2.6-flare`).map(option => option.value)).toEqual([
      `1024x1024`,
      `1536x1024`,
      `1024x1536`,
    ])
    expect(imageQualityOptions(`gpt-image-2.6-flare`).map(option => option.value)).toContain(`auto`)
    expect(supportsImageStyle(`gpt-image-2.6-flare`)).toBe(false)
  })

  it(`keeps DALL-E 3 style only for that family`, () => {
    expect(imageQualityOptions(`dall-e-3`).map(option => option.value)).toEqual([`standard`, `hd`])
    expect(imageSizeOptions(`dall-e-3`).map(option => option.value)).toEqual([
      `1024x1024`,
      `1792x1024`,
      `1024x1792`,
    ])
    expect(supportsImageStyle(`dall-e-3`)).toBe(true)
    expect(imageSizeOptions(`ideogram-v3`).map(option => option.value)).toEqual([`1024x1024`])
    expect(imageQualityOptions(`Kwai-Kolors/Kolors`)).toEqual([])
  })
})
