import { describe, expect, it } from 'vitest'
import { imageServiceOptions, serviceOptions } from './ai-service-options'

const removedChatModels = [
  `o3-mini`,
  `o4-mini`,
  `o3`,
  `gpt-4-turbo`,
  `gpt-4.1-nano`,
  `gpt-5-mini`,
  `gpt-5-nano`,
]

const removedImageModels = [
  `gpt-image-1`,
  `gpt-image-1-mini`,
  `dall-e-3`,
  `dall-e-2`,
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

  it(`keeps the 302.AI image list on models that gateway still serves`, () => {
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
    for (const id of removedImageModels)
      expect(proxy?.models).not.toContain(id)
  })
})
