import type { Cue } from './compose/subtitles'
import { captionCues, toSrt } from './compose/subtitles'

export interface CompositionClip {
  video: Blob
  narration?: Blob
  caption: string
}

interface CompositionOptions {
  subtitles: boolean
  signal: AbortSignal
  onProgress: (fraction: number) => void
}

const mediaError = `ai.video.mediaError`
const formats = [
  `video/mp4;codecs=avc1.4d0028,mp4a.40.2`,
  `video/mp4;codecs=avc1.4d0028,opus`,
  `video/mp4`,
  `video/webm;codecs=vp9,opus`,
  `video/webm;codecs=vp8,opus`,
  `video/webm`,
]

// Bound native operations including play(), resume() and the recorder's final
// data flush: autoplay policies and broken media can leave them pending.
async function waitFor<T>(task: Promise<T>, signal: AbortSignal, timeout = 15000) {
  let timer: number | undefined
  let cancel!: () => void
  const stopped = new Promise<never>((_, reject) => {
    cancel = () => reject(new Error(mediaError))
    signal.addEventListener(`abort`, cancel, { once: true })
    timer = window.setTimeout(cancel, timeout)
    if (signal.aborted)
      cancel()
  })
  try {
    return await Promise.race([stopped, task])
  }
  finally {
    window.clearTimeout(timer)
    signal.removeEventListener(`abort`, cancel)
  }
}

async function prepareShot(
  clip: CompositionClip,
  video: HTMLVideoElement,
  audio: AudioContext,
  output: MediaStreamAudioDestinationNode,
  signal: AbortSignal,
) {
  video.playsInline = true
  video.preload = `auto`
  video.muted = !!clip.narration
  const loaded = new Promise<void>(resolve => video.addEventListener(`loadeddata`, () => resolve(), { once: true, signal }))
  video.src = URL.createObjectURL(clip.video)
  await waitFor(loaded, signal)
  // Chunked WebM recordings may omit duration. Seeking past EOF lets the
  // demuxer discover the last timestamp before we rewind the local blob.
  if (video.duration === Infinity) {
    for (const position of [Number.MAX_SAFE_INTEGER, 0]) {
      const seeked = new Promise<void>(resolve => video.addEventListener(`seeked`, () => resolve(), { once: true, signal }))
      video.currentTime = position
      await waitFor(seeked, signal)
    }
  }
  if (!video.videoWidth || !video.videoHeight || !Number.isFinite(video.duration) || video.duration <= 0)
    throw new Error(mediaError)

  let speech: AudioBufferSourceNode | undefined
  if (clip.narration) {
    const bytes = await waitFor(clip.narration.arrayBuffer(), signal)
    speech = audio.createBufferSource()
    speech.buffer = await waitFor(audio.decodeAudioData(bytes), signal)
    speech.connect(output)
  }
  else {
    audio.createMediaElementSource(video).connect(output)
  }
  return { video, speech, caption: clip.caption }
}

function setupCanvas(canvas: HTMLCanvasElement, first: HTMLVideoElement) {
  // Preserve the first shot's orientation, keeping even encoder dimensions.
  const scale = Math.min(1, 1920 / Math.max(first.videoWidth, first.videoHeight), 1080 / Math.min(first.videoWidth, first.videoHeight))
  canvas.width = 2 * Math.round(first.videoWidth * scale / 2)
  canvas.height = 2 * Math.round(first.videoHeight * scale / 2)
  const ctx = canvas.getContext(`2d`, { alpha: false })
  if (!ctx)
    throw new Error(`ai.video.unsupported`)
  const size = Math.max(1, Math.round(Math.min(canvas.width, canvas.height) / 18))
  ctx.font = `bold ${size}px system-ui, sans-serif`
  ctx.textAlign = `center`
  ctx.textBaseline = `middle`
  ctx.lineJoin = `round`
  ctx.lineWidth = size / 7
  ctx.strokeStyle = `rgba(0,0,0,0.88)`
  return { ctx, size }
}

function paint({ ctx, size }: ReturnType<typeof setupCanvas>, video: HTMLVideoElement, lines?: string[]) {
  const { width, height } = ctx.canvas
  const scale = Math.min(width / video.videoWidth, height / video.videoHeight)
  const w = video.videoWidth * scale
  const h = video.videoHeight * scale
  ctx.fillStyle = `black`
  ctx.fillRect(0, 0, width, height)
  ctx.drawImage(video, (width - w) / 2, (height - h) / 2, w, h)
  ctx.fillStyle = `white`
  lines?.forEach((line, index) => {
    const y = height * 0.9 - size * 1.25 * (lines.length - 1 - index)
    ctx.strokeText(line, width / 2, y)
    ctx.fillText(line, width / 2, y)
  })
}

async function recordFrames(signal: AbortSignal, duration: number, draw: () => boolean) {
  let timer: number | undefined
  const playback = new Promise<void>((resolve, reject) => {
    timer = window.setInterval(() => {
      try {
        if (draw())
          resolve()
      }
      catch (error) {
        reject(error)
      }
    }, 1000 / 30)
  })
  try {
    await waitFor(playback, signal, duration * 1000 + 10000)
  }
  finally {
    window.clearInterval(timer)
  }
}

export async function composeVideo(clips: CompositionClip[], options: CompositionOptions): Promise<{ video: Blob, srt: string }> {
  if (options.signal.aborted)
    throw new DOMException(`Aborted`, `AbortError`)
  if (typeof MediaRecorder === `undefined` || !MediaRecorder.isTypeSupported || typeof document === `undefined` || typeof AudioContext === `undefined`)
    throw new Error(`ai.video.unsupported`)
  const mimeType = formats.find(type => MediaRecorder.isTypeSupported(type))
  const canvas = document.createElement(`canvas`)
  if (!mimeType || !canvas.captureStream)
    throw new Error(`ai.video.unsupported`)
  if (!clips.length || document.hidden)
    throw new Error(mediaError)

  const lifetime = new AbortController()
  const { signal } = lifetime
  const fail = () => lifetime.abort()
  options.signal.addEventListener(`abort`, fail, { signal })
  // Background tabs can suspend video frame delivery while audio continues.
  document.addEventListener(`visibilitychange`, () => {
    if (document.hidden)
      fail()
  }, { signal })

  const videos: HTMLVideoElement[] = []
  let audio: AudioContext | undefined
  let stream: MediaStream | undefined
  let recorder: MediaRecorder | undefined
  try {
    audio = new AudioContext()
    await waitFor(audio.resume(), signal)
    const output = audio.createMediaStreamDestination()
    stream = output.stream
    // Decode before starting the real-time recorder to avoid gaps at cuts.
    const shots = []
    for (const clip of clips) {
      const video = document.createElement(`video`)
      videos.push(video)
      video.addEventListener(`error`, fail, { signal })
      shots.push(await prepareShot(clip, video, audio, output, signal))
    }

    const surface = setupCanvas(canvas, videos[0])
    const fits = (line: string) => surface.ctx.measureText(line).width <= canvas.width * 0.88
    const subtitles = shots.map(({ caption, video, speech }) => captionCues(caption, speech?.buffer?.duration ?? video.duration, fits))
    stream.addTrack(canvas.captureStream(30).getVideoTracks()[0])
    recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 8000000, audioBitsPerSecond: 160000 })
    const chunks: Blob[] = []
    recorder.ondataavailable = ({ data }) => {
      if (data.size)
        chunks.push(data)
    }
    recorder.onerror = fail
    recorder.onstop = fail
    const cues: Cue[] = []
    // Keep feeding the encoder after a speech node finishes, or it can drop
    // the final partial audio packet instead of padding it with silence.
    const silence = audio.createConstantSource()
    silence.offset.value = 0
    silence.connect(output)
    silence.start()

    const clock = audio
    const origin = clock.currentTime
    recorder.start()
    // Prime both encoders before the first syllable, even for sub-frame clips.
    paint(surface, videos[0])
    await recordFrames(signal, 0.1, () => {
      paint(surface, videos[0])
      return clock.currentTime - origin >= 0.1
    })
    for (const [index, { video, speech }] of shots.entries()) {
      const duration = Math.max(video.duration, speech?.buffer?.duration ?? 0)
      const pages = subtitles[index]
      paint(surface, video, options.subtitles ? pages[0]?.lines : undefined)
      await waitFor(video.play(), signal)
      const start = clock.currentTime
      speech?.start(start)
      const offset = start - origin
      for (const page of pages)
        cues.push({ ...page, start: offset + page.start, end: offset + page.end })

      // Allow the encoder to finish its last audio packets before stopping.
      const tail = index === shots.length - 1 ? 0.12 : 0
      await recordFrames(signal, duration, () => {
        const elapsed = clock.currentTime - start
        const page = options.subtitles ? pages.find(cue => elapsed < cue.end) : undefined
        paint(surface, video, page?.lines)
        options.onProgress((index + Math.min(0.99, elapsed / duration)) / shots.length)
        // A short video may have ended before play() resolved. Keep painting
        // its last frame until the full narration has played.
        return elapsed >= duration + tail && (video.ended || video.currentTime >= video.duration)
      })
      video.pause()
    }

    const stopped = new Promise<void>((resolve) => {
      recorder!.onstop = () => resolve()
    })
    recorder.stop()
    await waitFor(stopped, signal)
    if (!chunks.length)
      throw new Error(mediaError)
    options.onProgress(1)
    return { video: new Blob(chunks, { type: mimeType.split(`;`)[0] }), srt: toSrt(cues) }
  }
  catch (error) {
    if (options.signal.aborted)
      throw new DOMException(`Aborted`, `AbortError`)
    if (error instanceof Error && error.message === `ai.video.unsupported`)
      throw error
    throw new Error(mediaError)
  }
  finally {
    lifetime.abort()
    if (recorder && recorder.state !== `inactive`)
      recorder.stop()
    stream?.getTracks().forEach(track => track.stop())
    for (const video of videos) {
      video.pause()
      URL.revokeObjectURL(video.src)
      video.removeAttribute(`src`)
      video.load()
    }
    void audio?.close().catch(() => {})
  }
}
