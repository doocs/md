import type { ChatConfig, SpeechConfig } from './script'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { optimizePrompt, planStoryboard, synthesizeSpeech } from './script'

const chat: ChatConfig = {
  type: `openai`,
  endpoint: `https://chat.example/v1/`,
  apiKey: `chat-secret`,
  model: `chat-model`,
  temperature: 0.4,
  maxToken: 1024,
}
const speech: SpeechConfig = {
  endpoint: `https://voice.example/v1`,
  apiKey: `speech-secret`,
  model: `tts-1`,
  voice: `alloy`,
}
const shot = { prompt: `湖面泛起涟漪`, narration: `雨来了。` }
const signal = new AbortController().signal
const request = vi.fn<typeof fetch>()

beforeEach(() => {
  vi.stubGlobal(`fetch`, request.mockReset())
})

afterEach(() => {
  vi.unstubAllGlobals()
})

function completion(content: unknown, finish_reason = `stop`) {
  return Response.json({ choices: [{ message: { content }, finish_reason }] })
}

describe(`planStoryboard`, () => {
  it(`requests a source-language storyboard and returns only the editable fields in order`, async () => {
    const shots = [{ ...shot, prompt: ` ${shot.prompt} `, id: 4 }, { prompt: `云散`, narration: `天晴了。` }]
    request.mockResolvedValueOnce(completion(`\`\`\`json\n${JSON.stringify({ shots })}\n\`\`\``))
    const result = await planStoryboard(chat, `# 雨后`, 2, 5, signal)
    expect(result).toEqual([shot, shots[1]])
    const [url, options] = request.mock.calls[0]
    expect(url).toBe(`https://chat.example/v1/chat/completions`)
    expect(options?.headers).toMatchObject({ Authorization: `Bearer chat-secret` })
    expect(options?.signal).toBe(signal)
    const body = JSON.parse(String(options?.body))
    expect(body).toMatchObject({ model: chat.model, temperature: 0.4, max_tokens: 1024, stream: false })
    expect(body.messages[0]).toMatchObject({ role: `system`, content: expect.stringContaining(`original language`) })
    expect(body.messages[0].content).toContain(`2 consecutive video shots, 5 seconds each`)
    expect(body.messages[1]).toEqual({ role: `user`, content: `# 雨后` })
  })

  it(`accepts bare JSON arrays`, async () => {
    request.mockResolvedValueOnce(completion(JSON.stringify([shot])))
    await expect(planStoryboard(chat, `雨`, 1, 3, signal)).resolves.toEqual([shot])
  })

  it.each([
    `not JSON`,
    `null`,
    `{"shots":{}}`,
    JSON.stringify([shot, shot]),
    JSON.stringify([null]),
    JSON.stringify([{ ...shot, prompt: ` ` }]),
    JSON.stringify([{ ...shot, narration: 123 }]),
    JSON.stringify([{ ...shot, prompt: `a`.repeat(2001) }]),
    JSON.stringify([{ ...shot, narration: `a`.repeat(4097) }]),
  ])(`rejects malformed or mismatched shots (case %#)`, async (content) => {
    request.mockResolvedValueOnce(completion(content))
    await expect(planStoryboard(chat, `article`, 1, 3, signal)).rejects.toThrow(`ai.video.invalidScript`)
  })

  it(`validates input before making a request`, async () => {
    for (const [article, count, duration] of [[``, 1, 5], [`a`.repeat(20001), 1, 5], [`x`, 1.5, 3], [`x`, 13, 3], [`x`, 1, 0]] as const)
      await expect(planStoryboard(chat, article, count, duration, signal)).rejects.toThrow(`ai.video.invalidScript`)
    expect(request).not.toHaveBeenCalled()
  })
})

describe(`optimizePrompt`, () => {
  it(`uses the built-in chat service without forwarding a key and clamps the token budget`, async () => {
    const config = { ...chat, type: `default`, maxToken: 1, endpoint: `https://chat.example/v1/chat/completions` }
    request.mockResolvedValueOnce(completion(`  Plan large sur le lac.  `))
    await expect(optimizePrompt(config, `Un lac`, signal)).resolves.toBe(`Plan large sur le lac.`)
    const [url, options] = request.mock.calls[0]
    expect(url).toBe(config.endpoint)
    expect(options?.headers).toEqual({ 'Content-Type': `application/json` })
    const body = JSON.parse(String(options?.body))
    expect(body.max_tokens).toBe(16)
    expect(body.messages[1]).toEqual({ role: `user`, content: `Un lac` })
  })

  it(`rejects incomplete, empty, non-text and oversized output`, async () => {
    for (const response of [completion(`partial`, `length`), completion(` `), completion({}), completion(`x`.repeat(2001)), Response.json({})]) {
      request.mockResolvedValueOnce(response)
      await expect(optimizePrompt(chat, `lake`, signal)).rejects.toThrow(`ai.video.invalidScript`)
    }
  })

  it(`does not expose API, parsing or transport errors`, async () => {
    request
      .mockResolvedValueOnce(Response.json({ error: { message: chat.apiKey } }, { status: 401 }))
      .mockResolvedValueOnce(Response.json({ error: { message: chat.apiKey } }))
      .mockResolvedValueOnce(new Response(chat.apiKey))
      .mockRejectedValueOnce(new Error(chat.apiKey))
    for (let i = 0; i < 4; i++)
      await expect(optimizePrompt(chat, `lake`, signal)).rejects.toThrow(/^ai\.video\.requestFailed$/)
  })

  it(`does not submit missing credentials, an invalid model or an oversized prompt`, async () => {
    await expect(optimizePrompt({ ...chat, apiKey: `` }, `lake`, signal)).rejects.toThrow(`ai.video.configRequired`)
    await expect(optimizePrompt({ ...chat, model: ` ` }, `lake`, signal)).rejects.toThrow(`ai.video.configRequired`)
    await expect(optimizePrompt(chat, `a`.repeat(2001), signal)).rejects.toThrow(`ai.video.invalidScript`)
    expect(request).not.toHaveBeenCalled()
  })
})

describe(`synthesizeSpeech`, () => {
  it.each([`/`, `/audio/speech/`, `/chat/completions`, `?token=discard#part`])(`sends only to the configured speech service (suffix %s)`, async (suffix) => {
    request.mockResolvedValueOnce(new Response(`sound`, { headers: { 'Content-Type': `audio/mpeg` } }))
    const audio = await synthesizeSpeech({ ...speech, endpoint: speech.endpoint + suffix }, `  Bonjour. `, signal)
    expect(audio.type).toBe(`audio/mpeg`)
    expect(await audio.text()).toBe(`sound`)
    expect(request).toHaveBeenCalledExactlyOnceWith(`https://voice.example/v1/audio/speech`, {
      method: `POST`,
      headers: { 'Content-Type': `application/json`, 'Authorization': `Bearer speech-secret` },
      body: expect.any(String),
      signal,
      redirect: `error`,
      credentials: `omit`,
      referrerPolicy: `no-referrer`,
    })
    expect(JSON.parse(String(request.mock.calls[0][1]?.body))).toEqual({
      model: `tts-1`,
      voice: `alloy`,
      input: `Bonjour.`,
      response_format: `mp3`,
    })
  })

  it.each([``, `/v1`, `http://remote.example`, `https://user:pass@voice.example`, `file:///tmp/x`, `data:text/plain,test`])(`rejects unsafe endpoint %s`, async (endpoint) => {
    await expect(synthesizeSpeech({ ...speech, endpoint }, `Hi`, signal)).rejects.toThrow(`ai.video.configRequired`)
    expect(request).not.toHaveBeenCalled()
  })

  it(`rejects incomplete configuration and empty or oversized narration`, async () => {
    for (const field of [`model`, `voice`, `apiKey`])
      await expect(synthesizeSpeech({ ...speech, [field]: ` ` }, `Hi`, signal)).rejects.toThrow(`ai.video.configRequired`)
    for (const text of [` `, `x`.repeat(4097)])
      await expect(synthesizeSpeech(speech, text, signal)).rejects.toThrow(`ai.video.invalidScript`)
    expect(request).not.toHaveBeenCalled()
  })

  it(`rejects failed, empty and non-audio responses without exposing credentials`, async () => {
    request
      .mockResolvedValueOnce(new Response(speech.apiKey, { status: 401 }))
      .mockResolvedValueOnce(new Response(null, { headers: { 'Content-Type': `audio/mpeg` } }))
      .mockResolvedValueOnce(Response.json({ error: speech.apiKey }))
      .mockRejectedValueOnce(new Error(speech.apiKey))
    for (let i = 0; i < 4; i++)
      await expect(synthesizeSpeech(speech, `Hi`, signal)).rejects.toThrow(/^ai\.video\.speechFailed$/)
  })
})

it(`honors pre-aborted and in-flight signals without surfacing arbitrary abort reasons`, async () => {
  const controller = new AbortController()
  request.mockImplementationOnce(async (_, options) => {
    expect(options?.signal).toBe(controller.signal)
    controller.abort(new Error(chat.apiKey))
    return completion(`late result`)
  })
  await expect(optimizePrompt(chat, `lake`, controller.signal)).rejects.toMatchObject({ name: `AbortError` })
  await expect(synthesizeSpeech(speech, `Hi`, controller.signal)).rejects.toMatchObject({ name: `AbortError` })
  expect(request).toHaveBeenCalledTimes(1)
})
