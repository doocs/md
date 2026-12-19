import type { VideoRequest, VideoResult } from './providers'
import { uuidv4 } from '@md/shared/utils/uuid'
import { queryVideo, submitVideo } from './providers'

export interface VideoJob {
  id: string
  created: number
  request: Omit<VideoRequest, 'apiKey' | 'image'>
  hasImage: boolean
  remoteId?: string
  status: VideoResult['status'] | 'submitting' | 'paused'
  progress?: number
  url?: string
  error?: string
}

export function newJob(input: VideoRequest): VideoJob {
  const { apiKey, image, ...request } = input
  return { id: uuidv4(), created: Date.now(), request, hasImage: !!image, status: `submitting` }
}

export function videoError(error: unknown) {
  if (error instanceof Error && error.message.startsWith(`ai.video.`))
    return error.message
  if (error instanceof TypeError || !(error instanceof Error) || !error.message.trim())
    return `ai.video.requestFailed`
  return error.message
}

export function videoErrorText(error: unknown, translate: (key: string) => string) {
  const message = videoError(error)
  return message.startsWith(`ai.video.`) ? translate(message) : message
}

/** Only status reads may be retried automatically. A lost POST response can still mean a paid job. */
export function createVideoQueue(requestFor: (job: VideoJob) => VideoRequest) {
  const running = new Map<string, AbortController>()

  function pause(job: VideoJob) {
    running.get(job.id)?.abort()
    running.delete(job.id)
    job.status = `paused`
  }

  async function run(job: VideoJob, submission?: VideoRequest) {
    if (running.has(job.id))
      return
    if (!submission && !job.remoteId) {
      job.status = `failed`
      job.error = `ai.video.interrupted`
      return
    }

    const controller = new AbortController()
    const { signal } = controller
    running.set(job.id, controller)
    job.error = undefined
    job.status = submission ? `submitting` : `pending`
    const started = Date.now()
    let failures = 0
    try {
      while (!signal.aborted) {
        const timeout = AbortSignal.any([signal, AbortSignal.timeout(90_000)])
        try {
          const result = submission
            ? await submitVideo(submission, timeout)
            : await queryVideo(requestFor(job), job.remoteId!, timeout)
          if (signal.aborted)
            return
          submission = undefined
          failures = 0
          job.remoteId = result.id
          job.status = result.status
          job.progress = result.progress
          job.url = result.url
          job.error = result.error
          if (result.status !== `pending`)
            return
        }
        catch (error) {
          if (signal.aborted)
            return
          if (submission || ++failures >= 4 || videoError(error) === `ai.video.configRequired`) {
            job.status = submission ? `failed` : `paused`
            job.error = submission && (error instanceof TypeError || timeout.aborted) ? `ai.video.interrupted` : videoError(error)
            return
          }
        }
        if (Date.now() - started > 2 * 60 * 60 * 1000) {
          job.status = `paused`
          return
        }
        await new Promise<void>((resolve) => {
          const timer = setTimeout(finish, 5000 * 2 ** failures)
          function finish() {
            clearTimeout(timer)
            signal.removeEventListener(`abort`, finish)
            resolve()
          }
          signal.addEventListener(`abort`, finish, { once: true })
        })
      }
    }
    finally {
      if (running.get(job.id) === controller)
        running.delete(job.id)
    }
  }

  function restore(jobs: VideoJob[]) {
    for (const job of jobs) {
      if (job.status === `pending` || job.status === `submitting`)
        void run(job)
    }
  }

  function dispose() {
    running.forEach(controller => controller.abort())
    running.clear()
  }

  return { run, pause, restore, dispose }
}
