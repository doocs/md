import { afterEach, describe, expect, it, vi } from 'vitest'
import { composeVideo } from './compose'
import { captionCues, toSrt } from './compose/subtitles'

describe(`video subtitles`, () => {
  it(`wraps at words and uses two-line pages weighted by text length`, () => {
    const cues = captionCues(`  one two\n\nthree  four `, 15, line => line.length <= 7)
    expect(cues).toEqual([
      { start: 0, end: 11.25, lines: [`one two`, `three`] },
      { start: 11.25, end: 15, lines: [`four`] },
    ])
  })

  it(`wraps unspaced text without splitting Unicode code points`, () => {
    const cues = captionCues(`第一段🎬结束`, 3, line => Array.from(line).length <= 2)
    expect(cues).toEqual([
      { start: 0, end: 2, lines: [`第一`, `段🎬`] },
      { start: 2, end: 3, lines: [`结束`] },
    ])
  })

  it(`omits empty subtitles and rounds SRT time across minute and hour boundaries`, () => {
    expect(toSrt(captionCues(` \n `, 5, () => true))).toBe(``)
    expect(toSrt([
      { start: 59.9996, end: 61.125, lines: [`A`, `B`] },
      { start: 3599.9999, end: 3600.008, lines: [`C`] },
    ])).toBe(`1\n00:01:00,000 --> 00:01:01,125\nA\nB\n\n2\n01:00:00,000 --> 01:00:00,008\nC\n`)
  })
})

describe(`composeVideo`, () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  const clips = [{ video: new Blob([`video`]), caption: `test` }]
  function compose(controller = new AbortController()) {
    return composeVideo(clips, { subtitles: true, signal: controller.signal, onProgress: vi.fn() })
  }

  it(`reports missing browser APIs, but gives pre-existing cancellation priority`, async () => {
    await expect(compose()).rejects.toThrow(`ai.video.unsupported`)
    const controller = new AbortController()
    controller.abort(`user cancelled`)
    await expect(compose(controller)).rejects.toMatchObject({ name: `AbortError` })
  })

  function mockBrowser() {
    vi.useFakeTimers()
    vi.setSystemTime(0)
    const video = Object.assign(new EventTarget(), {
      pause: vi.fn(), load: vi.fn(), removeAttribute: vi.fn(), play: vi.fn().mockResolvedValue(undefined),
      videoWidth: 320, videoHeight: 180, duration: 0.04, ended: true, muted: false,
    })
    const fillText = vi.fn()
    const canvas = {
      captureStream: () => ({ getVideoTracks: () => [{}] }),
      getContext: () => ({
        canvas, fillText, fillRect: vi.fn(), drawImage: vi.fn(), strokeText: vi.fn(), measureText: () => ({ width: 42 }),
      }),
    }
    const page = Object.assign(new EventTarget(), {
      hidden: false,
      createElement: (tag: string) => tag === `video` ? video : canvas,
    })
    const close = vi.fn().mockResolvedValue(undefined)
    const stop = vi.fn()
    const original = vi.fn(() => ({ connect: vi.fn() }))
    const speech = { start: vi.fn(), connect: vi.fn() }
    const finish = vi.fn()
    vi.stubGlobal(`window`, globalThis)
    vi.stubGlobal(`document`, page)
    vi.stubGlobal(`MediaRecorder`, class {
      static isTypeSupported = (type: string) => type.startsWith(`video/webm`)
      state = `recording`
      ondataavailable!: (event: { data: Blob }) => void
      onstop!: () => void
      start() {}
      stop() {
        this.state = `inactive`
        finish(Date.now())
        this.ondataavailable({ data: new Blob([`recording`]) })
        this.onstop()
      }
    })
    vi.stubGlobal(`AudioContext`, class {
      close = close
      resume = async () => {}
      createMediaStreamDestination = () => ({ stream: { addTrack: vi.fn(), getTracks: () => [{ stop }] } })
      createConstantSource = () => ({ offset: {}, connect: vi.fn(), start: vi.fn() })
      createMediaElementSource = original
      createBufferSource = () => speech
      decodeAudioData = async () => ({ duration: 1 })
      get currentTime() { return Date.now() / 1000 }
    })
    vi.spyOn(URL, `createObjectURL`).mockReturnValue(`blob:clip`)
    const revoke = vi.spyOn(URL, `revokeObjectURL`).mockImplementation(() => {})
    return { video, page, close, stop, revoke, fillText, original, speech, finish }
  }

  it.each([false, true])(`finishes a short clip that ended before play resolved (narration: %s)`, async (narrated) => {
    const { video, fillText, original, speech, finish } = mockBrowser()
    const onProgress = vi.fn()
    const narration = narrated ? new Blob([`speech`]) : undefined
    const result = composeVideo([{ ...clips[0], narration }], {
      subtitles: narrated, signal: new AbortController().signal, onProgress,
    })
    await vi.advanceTimersByTimeAsync(0)
    video.dispatchEvent(new Event(`loadeddata`))
    await vi.advanceTimersByTimeAsync(1500)
    const output = await result
    expect(output.video.type).toBe(`video/webm`)
    expect(output.srt).toContain(`\ntest\n`)
    const [start, end] = Array.from(output.srt.matchAll(/00:00:(\d\d),(\d{3})/g), match => Number(match[1] + match[2]))
    expect(end - start).toBe(narrated ? 1000 : 40)
    expect(finish.mock.calls[0][0]).toBeGreaterThanOrEqual(end)
    expect(video.muted).toBe(narrated)
    expect(original).toHaveBeenCalledTimes(narrated ? 0 : 1)
    expect(speech.start).toHaveBeenCalledTimes(narrated ? 1 : 0)
    expect(fillText.mock.calls.length > 0).toBe(narrated)
    expect(onProgress).toHaveBeenLastCalledWith(1)
    expect(vi.getTimerCount()).toBe(0)
  })

  it.each([`cancel`, `hidden`, `timeout`, `error`])(`releases a stalled clip on %s`, async (reason) => {
    const { video, page, close, stop, revoke } = mockBrowser()
    const controller = new AbortController()
    const result = compose(controller)
    const rejection = reason === `cancel`
      ? expect(result).rejects.toMatchObject({ name: `AbortError` })
      : expect(result).rejects.toThrow(`ai.video.mediaError`)
    await vi.advanceTimersByTimeAsync(0)
    if (reason === `cancel`)
      controller.abort()
    if (reason === `hidden`) {
      page.hidden = true
      page.dispatchEvent(new Event(`visibilitychange`))
    }
    if (reason === `timeout`)
      await vi.advanceTimersByTimeAsync(16000)
    if (reason === `error`)
      video.dispatchEvent(new Event(`error`))
    await rejection
    expect(revoke).toHaveBeenCalledWith(`blob:clip`)
    expect(video.pause).toHaveBeenCalledOnce()
    expect(video.removeAttribute).toHaveBeenCalledWith(`src`)
    expect(stop).toHaveBeenCalledOnce()
    expect(close).toHaveBeenCalledOnce()
    expect(vi.getTimerCount()).toBe(0)
  })
})
