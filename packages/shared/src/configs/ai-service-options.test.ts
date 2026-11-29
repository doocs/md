import { describe, expect, it } from 'vitest'
import {
  imageServiceOptions,
  replaceRetiredChatModel,
  replaceRetiredImageModel,
  retiredChatModelReplacements,
  retiredImageModelReplacements,
  serviceOptions,
} from './ai-service-options'

const removedChatModels = [
  ...Object.keys(retiredChatModelReplacements),
  `o3`,
  `gpt-5-mini`,
  `gpt-5-nano`,
]

describe(`serviceOptions`, () => {
  it(`drops shutdown OpenAI chat ids and lists their replacements`, () => {
    const openAI = serviceOptions.find(service => service.value === `openai`)
    const proxy = serviceOptions.find(service => service.value === `302ai`)

    expect(openAI?.models).toEqual(expect.arrayContaining([
      `gpt-5.6-sol`,
      `gpt-5.6-terra`,
      `gpt-5.6-luna`,
      `gpt-6.1-sol`,
      `gpt-6.1-terra`,
      `gpt-6-luna`,
    ]))
    for (const id of removedChatModels) {
      expect(openAI?.models).not.toContain(id)
      expect(proxy?.models).not.toContain(id)
    }
    expect(proxy?.models).toEqual([
      `gpt-6.1-sol`,
      `gpt-6.1-terra`,
      `gpt-6-luna`,
      `gpt-5.6-sol`,
      `gpt-5.6-terra`,
      `gpt-5.6-luna`,
      `gpt-5.4`,
      `gpt-5.4-mini`,
      `gpt-4o-mini`,
      `claude-sonnet-4-6`,
      `claude-opus-4-8`,
      `claude-haiku-4-5-20251001`,
      `gemini-3.1-flash-lite`,
      `deepseek-v4-pro`,
      `deepseek-v4-flash`,
    ])
  })
})

describe(`imageServiceOptions`, () => {
  it(`defaults the direct OpenAI provider to a supported image model`, () => {
    const openAI = imageServiceOptions.find(service => service.value === `openai`)

    expect(openAI?.models).toEqual([
      `gpt-image-2.6-flare`,
      `gpt-image-2.6-sunburst`,
    ])
  })

  it(`replaces shutdown image ids on the 302.AI passthrough list`, () => {
    const proxy = imageServiceOptions.find(service => service.value === `302ai`)

    expect(proxy?.models).toEqual([
      `gpt-image-2.6-flare`,
      `gpt-image-2.6-sunburst`,
      `gemini-2.5-flash-image`,
      `doubao-seedream-4-0-250828`,
      `doubao-seedream-3-0-t2i-250415`,
      `ideogram-v3`,
      `ideogram-v3-turbo`,
      `midjourney-v7`,
      `midjourney-v6-1`,
      `wan2.5-t2i-preview`,
      `recraft-v3`,
    ])
    for (const id of Object.keys(retiredImageModelReplacements))
      expect(proxy?.models).not.toContain(id)
  })
})

describe(`replaceRetiredChatModel`, () => {
  it(`rewrites saved OpenAI and 302.AI ids that already fail`, () => {
    expect(replaceRetiredChatModel(`openai`, `o3-mini`)).toBe(`gpt-5.6-sol`)
    expect(replaceRetiredChatModel(`openai`, `gpt-4-turbo`)).toBe(`gpt-5.6-sol`)
    expect(replaceRetiredChatModel(`302ai`, `o4-mini`)).toBe(`gpt-5.6-terra`)
    expect(replaceRetiredChatModel(`302ai`, `gpt-4o`)).toBe(`gpt-5.4`)
    expect(replaceRetiredChatModel(`302ai`, `grok-3`)).toBe(`gpt-6.1-sol`)
    expect(replaceRetiredChatModel(`302ai`, `gemini-2.5-flash`)).toBe(`gemini-3.1-flash-lite`)
    expect(replaceRetiredChatModel(`openai`, `gpt-4o`)).toBe(`gpt-4o`)
    expect(replaceRetiredChatModel(`openai`, `gpt-4.1-nano`)).toBe(`gpt-5.6-luna`)
  })

  it(`leaves custom endpoints and models that still respond unchanged`, () => {
    expect(replaceRetiredChatModel(`custom`, `o3-mini`)).toBe(`o3-mini`)
    expect(replaceRetiredChatModel(`openai`, `o3`)).toBe(`o3`)
    expect(replaceRetiredChatModel(`openai`, `gpt-5.5`)).toBe(`gpt-5.5`)
  })
})

describe(`replaceRetiredImageModel`, () => {
  it(`rewrites saved image ids that OpenAI no longer serves`, () => {
    expect(replaceRetiredImageModel(`openai`, `gpt-image-1`)).toBe(`gpt-image-2.6-sunburst`)
    expect(replaceRetiredImageModel(`openai`, `gpt-image-1-mini`)).toBe(`gpt-image-2.6-flare`)
    expect(replaceRetiredImageModel(`302ai`, `dall-e-3`)).toBe(`gpt-image-2.6-sunburst`)
    expect(replaceRetiredImageModel(`302ai`, `dall-e-2`)).toBe(`gpt-image-2.6-flare`)
    expect(replaceRetiredImageModel(`302ai`, `flux-kontext-max`)).toBe(`gpt-image-2.6-flare`)
    expect(replaceRetiredImageModel(`302ai`, `302-gemini-2.5-flash-image`)).toBe(`gemini-2.5-flash-image`)
    expect(replaceRetiredImageModel(`openai`, `flux-kontext-max`)).toBe(`flux-kontext-max`)
  })

  it(`leaves a custom endpoint on the model the user typed`, () => {
    expect(replaceRetiredImageModel(`custom`, `dall-e-3`)).toBe(`dall-e-3`)
  })
})
