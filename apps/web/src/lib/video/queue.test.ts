import type { VideoRequest } from './providers'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { queryVideo, submitVideo } from './providers'
import { createVideoQueue, newJob } from './queue'

vi.mock(`./providers`, () => ({ queryVideo: vi.fn(), submitVideo: vi.fn() }))

const request: VideoRequest = {
  provider: `ark`, apiKey: `private-key`, model: `model`, endpoint: `https://example.com`,
  prompt: `waterfall`, image: `data:image/png;base64,AAA`, ratio: `9:16`, resolution: `720p`, duration: 5,
}

describe(`video queue`, () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.resetAllMocks()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it(`persists only the job metadata and polls a single time after duplicate starts`, async () => {
    const job = newJob(request)
    expect(job.request).not.toHaveProperty(`apiKey`)
    expect(job.request).not.toHaveProperty(`image`)
    expect(job.hasImage).toBe(true)
    const queue = createVideoQueue(() => request)
    vi.mocked(submitVideo).mockResolvedValue({ status: `pending`, id: `abc`, progress: 1 })
    vi.mocked(queryVideo).mockResolvedValue({ status: `succeeded`, id: `abc`, url: `https://cdn.example/video.mp4` })
    const done = queue.run(job, request)
    await queue.run(job, request)
    expect(job.progress).toBe(1)
    await vi.advanceTimersByTimeAsync(5000)
    await done
    expect(submitVideo).toHaveBeenCalledTimes(1)
    expect(queryVideo).toHaveBeenCalledTimes(1)
    expect(job).toMatchObject({ status: `succeeded`, remoteId: `abc`, url: `https://cdn.example/video.mp4` })
  })

  it(`does not resubmit interrupted jobs or resume paused ones on reload`, async () => {
    const interrupted = newJob(request)
    const pending = { ...newJob(request), status: `pending` as const, remoteId: `abc` }
    const paused = { ...newJob(request), status: `paused` as const, remoteId: `other` }
    vi.mocked(queryVideo).mockResolvedValue({ status: `failed`, id: `abc` })
    createVideoQueue(() => request).restore([interrupted, pending, paused])
    await vi.advanceTimersByTimeAsync(0)
    expect(submitVideo).not.toHaveBeenCalled()
    expect(queryVideo).toHaveBeenCalledTimes(1)
    expect(pending.status).toBe(`failed`)
    expect(interrupted.error).toBe(`ai.video.interrupted`)
    expect(paused.status).toBe(`paused`)
  })

  it(`ignores late responses from paused requests and allows immediate resume`, async () => {
    const queue = createVideoQueue(() => request)
    const job = { ...newJob(request), remoteId: `abc` }
    vi.mocked(queryVideo)
      .mockResolvedValueOnce({ status: `failed`, id: `abc` })
      .mockResolvedValueOnce({ status: `pending`, id: `abc`, progress: 75 })
    const initial = queue.run(job)
    queue.pause(job)
    const resumed = queue.run(job)
    await initial
    expect(job).toMatchObject({ status: `pending`, progress: 75 })
    queue.pause(job)
    await resumed
    expect(vi.getTimerCount()).toBe(0)
  })

  it(`bounds retries for reads, but never retries an uncertain submission`, async () => {
    const queue = createVideoQueue(() => request)
    const job = newJob(request)
    vi.mocked(submitVideo).mockRejectedValue(new TypeError(`network`))
    await queue.run(job, request)
    expect(job.error).toBe(`ai.video.interrupted`)
    expect(submitVideo).toHaveBeenCalledTimes(1)
    job.remoteId = `abc`
    vi.mocked(queryVideo).mockRejectedValue(new Error(`network`))
    const done = queue.run(job)
    await vi.advanceTimersByTimeAsync(70_000)
    await done
    expect(queryVideo).toHaveBeenCalledTimes(4)
    expect(job.status).toBe(`paused`)
  })
})
