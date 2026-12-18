import type { ProviderId, VideoRequest } from '@/lib/video/providers'
import type { VideoJob } from '@/lib/video/queue'
import type { Shot, SpeechConfig } from '@/lib/video/script'
import { uuidv4 } from '@md/shared/utils/uuid'
import { t } from '@/i18n/translate'
import { downloadVideo, isPrivateVideo, providers } from '@/lib/video/providers'
import { createVideoQueue, newJob, videoError } from '@/lib/video/queue'
import { store } from '@/storage'

export interface Scene extends Shot {
  id: string
  jobId?: string
  attachment?: 'image' | 'video'
}

export function scene(shot: Shot = { prompt: ``, narration: `` }): Scene {
  return { ...shot, id: uuidv4() }
}

type Settings = Omit<VideoRequest, 'prompt' | 'image' | 'provider'>

function defaults(id: ProviderId): Settings {
  const service = providers[id]
  return {
    endpoint: service.endpoint,
    model: service.models[0] ?? ``,
    apiKey: ``,
    duration: service.durations[0] ?? 5,
    ratio: service.ratios[0] ?? ``,
    resolution: service.resolutions[0] ?? ``,
  }
}

export const useVideoStore = defineStore(`aiVideo`, () => {
  const services = store.reactive<{ provider: ProviderId, settings: Partial<Record<ProviderId, Settings>> }>(
    `videoServiceConfig`, { provider: `ark`, settings: {} },
  )
  const provider = computed(() => services.value.provider)
  const preset = computed(() => providers[provider.value])
  watch(provider, (id) => {
    services.value.settings[id] ??= defaults(id)
  }, { immediate: true, flush: `sync` })
  const settings = computed(() => services.value.settings[provider.value]!)
  const speech = store.reactive<SpeechConfig>(`videoSpeechConfig`, {
    endpoint: `https://api.openai.com/v1`, apiKey: ``, model: `gpt-4o-mini-tts`, voice: `alloy`,
  })
  const jobs = store.reactive<VideoJob[]>(`ai_video_jobs`, [])
  const shots = store.reactive<Scene[]>(`ai_video_shots`, [scene()])
  // Never serialize local files, base64 images, or temporary object URLs into history.
  const media = reactive(new Map<string, string | File>())
  const byId = computed(() => new Map(jobs.value.map(job => [job.id, job])))
  const pending = computed(() => jobs.value.filter(job => job.status === `pending` || job.status === `submitting`).length)

  function requestFor(job: VideoJob): VideoRequest {
    const config = services.value.settings[job.request.provider]
    if (!config || config.endpoint !== job.request.endpoint)
      throw new Error(`ai.video.configRequired`)
    return { ...job.request, apiKey: config.apiKey, image: job.hasImage ? `attached` : undefined }
  }

  const queue = createVideoQueue(requestFor)
  queue.restore(jobs.value)
  onScopeDispose(queue.dispose)

  function jobFor(shot: Scene) {
    return shot.jobId ? byId.value.get(shot.jobId) : undefined
  }

  function submit(shot: Scene) {
    const source = media.get(shot.id)
    const image = typeof source === `string` ? source : undefined
    if (shot.attachment && !image)
      throw new Error(`ai.video.missing`)
    const input = { ...settings.value, provider: provider.value, model: settings.value.model.trim(), prompt: shot.prompt.trim(), image }
    const job = newJob(input)
    jobs.value.unshift(job)
    shot.jobId = job.id
    void queue.run(jobs.value[0], input)
  }

  function attach(shot: Scene, file?: string | File) {
    shot.jobId = undefined
    shot.attachment = file ? typeof file === `string` ? `image` : `video` : undefined
    if (file)
      media.set(shot.id, file)
    else
      media.delete(shot.id)
  }

  function replaceShots(next: Shot[]) {
    media.clear()
    shots.value = next.map(scene)
  }

  function append(shot: Scene, reference?: string) {
    const last = shots.value[shots.value.length - 1]
    if (last && !last.jobId && !last.attachment && !last.prompt && !last.narration)
      shots.value.pop()
    else if (shots.value.length >= 12)
      return false
    if (reference)
      attach(shot, reference)
    shots.value.push(shot)
    return true
  }

  function dropJob(job: VideoJob) {
    queue.pause(job)
    for (const shot of shots.value) {
      if (shot.jobId === job.id)
        shot.jobId = undefined
    }
    jobs.value = jobs.value.filter(item => item.id !== job.id)
  }

  async function getClip(job: VideoJob, signal: AbortSignal) {
    if (!job.url)
      throw new Error(`ai.video.notReady`)
    const anonymous = { ...job.request, apiKey: `` }
    const input = isPrivateVideo(anonymous, job.url) ? requestFor(job) : anonymous
    try {
      return await downloadVideo(input, job.url, signal)
    }
    catch (error) {
      if (signal.aborted || videoError(error) === `ai.video.configRequired`)
        throw error
      throw new Error(`ai.video.mediaError`)
    }
  }

  const busy = ref(false)
  const progress = ref<number>()
  const output = shallowRef<{ video: Blob, srt: string }>()
  const subtitles = ref(true)
  const voiceover = ref(false)
  let active: AbortController | undefined

  async function perform(action: (signal: AbortSignal) => Promise<void>) {
    if (busy.value)
      return
    busy.value = true
    active = new AbortController()
    try {
      await action(active.signal)
    }
    catch (error) {
      if (!active.signal.aborted)
        toast.error(t(videoError(error)))
    }
    finally {
      busy.value = false
      progress.value = undefined
      active = undefined
    }
  }

  function cancel() {
    active?.abort()
  }

  function ready(shot: Scene) {
    return media.get(shot.id) instanceof File || jobFor(shot)?.status === `succeeded`
  }

  async function render(signal: AbortSignal) {
    const { composeVideo } = await import('@/lib/video/compose')
    const { synthesizeSpeech } = await import('@/lib/video/script')
    const clips = []
    const config = { ...speech.value }
    progress.value = 0
    for (const shot of shots.value) {
      signal.throwIfAborted()
      const local = media.get(shot.id)
      const video = local instanceof File ? local : await getClip(jobFor(shot)!, signal)
      const caption = shot.narration.trim()
      const narration = voiceover.value && caption ? await synthesizeSpeech(config, caption, signal) : undefined
      clips.push({ video, caption, narration })
      progress.value = clips.length / shots.value.length * 0.2
    }
    output.value = await composeVideo(clips, {
      signal,
      subtitles: subtitles.value,
      onProgress: (fraction) => { progress.value = 0.2 + fraction * 0.8 },
    })
  }

  return {
    services, settings, preset, provider, speech, jobs, shots, media, pending, jobFor, submit, attach,
    replaceShots, append, dropJob, getClip, ready, pause: queue.pause, resume: (job: VideoJob) => queue.run(job),
    busy, perform, cancel, progress, output, voiceover, subtitles, render,
  }
})
