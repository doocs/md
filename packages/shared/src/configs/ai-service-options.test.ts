import { describe, expect, it } from 'vitest'
import { imageServiceOptions } from './ai-service-options'

describe(`imageServiceOptions`, () => {
  it(`defaults the direct OpenAI provider to a supported image model`, () => {
    const openAI = imageServiceOptions.find(service => service.value === `openai`)

    expect(openAI?.models).toEqual([
      `gpt-image-2.6-flare`,
      `gpt-image-2.6-sunburst`,
    ])
  })
})
