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

const retiredElsewhere = [
  `gemini-2.0-flash`,
  `grok-2`,
  `grok-2-vision-1212`,
  `grok-3`,
  `grok-4`,
  `deepseek-chat`,
  `deepseek-reasoner`,
  `mixtral-8x7b-32768`,
  `gemma2-9b-it`,
  `hunyuan-turbos-latest`,
  `hunyuan-lite`,
  `moonshot-v1-8k`,
  `abab6.5s-chat`,
  `yi-lightning`,
  `Baichuan3-Turbo`,
]

describe(`serviceOptions`, () => {
  it(`leaves built-in chat models for the proxy catalog`, () => {
    const builtin = serviceOptions.find(service => service.value === `default`)

    expect(builtin?.endpoint).toBe(`https://proxy-ai.doocs.org/v1`)
    expect(builtin?.models).toEqual([])
  })

  it(`points chat presets at current provider models`, () => {
    const byValue = Object.fromEntries(serviceOptions.map(service => [service.value, service]))

    expect(byValue.openai?.models.slice(0, 2)).toEqual([`gpt-6.2-astra`, `gpt-6.2-sol`])
    expect(byValue.openai?.models).toEqual(expect.arrayContaining([
      `gpt-5.6-sol`,
      `gpt-5.6-terra`,
      `gpt-5.6-luna`,
      `gpt-6.1-sol`,
      `gpt-6.1-terra`,
      `gpt-6-luna`,
    ]))
    expect(byValue.deepseek?.models).toEqual([`deepseek-v4-pro`, `deepseek-flash`])
    expect(byValue.google?.models).toContain(`gemini-4-neon`)
    expect(byValue.xai?.models[0]).toBe(`grok-4.7`)
    expect(byValue.hunyuan?.endpoint).toBe(`https://tokenhub.tencentmaas.com/v1`)
    expect(byValue.hunyuan?.models).toContain(`hy4`)
    expect(byValue.moonshot?.models).toContain(`kimi-k3.1-pro`)
    expect(byValue.minimax?.models).toContain(`MiniMax-M3.1-Flash`)
    expect(byValue.bigmodel?.models).toContain(`glm-5.3`)
    expect(byValue.qwen?.models[0]).toBe(`qwen4-max`)
    expect(serviceOptions.some(service => service.value === `lingyiwanwu`)).toBe(false)
  })

  it(`drops shutdown OpenAI chat ids and keeps the 302.AI gateway list`, () => {
    const openAI = serviceOptions.find(service => service.value === `openai`)
    const proxy = serviceOptions.find(service => service.value === `302ai`)

    expect(proxy?.endpoint).toBe(`https://api.302ai.cn/v1`)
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

  it(`keeps the Atlas Cloud list on models that gateway still serves`, () => {
    const atlas = serviceOptions.find(service => service.value === `atlascloud`)

    expect(atlas?.endpoint).toBe(`https://api.atlascloud.ai/v1`)
    expect(atlas?.models).toEqual([
      `deepseek-ai/deepseek-v4-pro`,
      `deepseek-ai/deepseek-v4-flash`,
      `zai-org/glm-5.3`,
      `zai-org/glm-5.3-flash`,
      `moonshotai/kimi-k3`,
      `moonshotai/kimi-k2.6`,
      `qwen/qwen3.8-max`,
      `qwen/qwen3.5-flash`,
    ])
    expect(atlas?.models).not.toContain(`minimaxai/minimax-m3`)
  })

  it(`does not preset models that other providers have shut down`, () => {
    const preset = serviceOptions.flatMap(service => service.models)

    for (const model of retiredElsewhere)
      expect(preset, model).not.toContain(model)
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

  it(`presets current Gemini image models`, () => {
    const google = imageServiceOptions.find(service => service.value === `google`)

    expect(google?.models).toEqual([
      `gemini-nano-banana-2.1`,
      `gemini-3-pro-image`,
      `gemini-3.1-flash-image`,
      `gemini-3.1-flash-lite-image`,
    ])
  })

  it(`keeps the 302.AI image list on models that gateway still serves`, () => {
    const proxy = imageServiceOptions.find(service => service.value === `302ai`)

    expect(proxy?.endpoint).toBe(`https://api.302ai.cn/302`)
    expect(proxy?.models).toEqual([
      `gpt-image-2.6-flare`,
      `gpt-image-2.6-sunburst`,
      `gemini-3.1-flash-lite-image`,
      `gemini-2.5-flash-image`,
      `doubao-seedream-5-5-261028`,
      `doubao-seedream-4-0-250828`,
      `doubao-seedream-3-0-t2i-250415`,
      `recraft-v3`,
    ])
    for (const id of removedImageModels)
      expect(proxy?.models).not.toContain(id)
  })
})
