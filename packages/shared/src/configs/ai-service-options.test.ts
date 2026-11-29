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
    expect(proxy?.models).toEqual(expect.arrayContaining([`gpt-6.1-sol`, `gpt-5.6-terra`]))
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

    expect(proxy?.models.slice(0, 2)).toEqual([
      `gpt-image-2.6-flare`,
      `gpt-image-2.6-sunburst`,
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
  })

  it(`leaves a custom endpoint on the model the user typed`, () => {
    expect(replaceRetiredImageModel(`custom`, `dall-e-3`)).toBe(`dall-e-3`)
  })
})
