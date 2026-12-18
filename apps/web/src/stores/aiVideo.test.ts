import { createPinia, defineStore, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { computed, onScopeDispose, reactive, ref, shallowRef, watch } from 'vue'

vi.mock(`@/storage`, () => ({
  store: { reactive: (_key: string, initial: unknown) => ref(initial) },
}))
vi.mock(`@/i18n/translate`, () => ({ t: (key: string) => key }))

describe(`video studio`, () => {
  const request = vi.fn<typeof fetch>()

  beforeEach(() => {
    for (const [key, value] of Object.entries({ defineStore, computed, onScopeDispose, reactive, ref, shallowRef, watch }))
      vi.stubGlobal(key, value)
    vi.stubGlobal(`fetch`, request.mockReset())
    setActivePinia(createPinia())
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it(`keeps keys scoped to their original provider and endpoint across switches`, async () => {
    const { useVideoStore } = await import('./aiVideo')
    const studio = useVideoStore()
    studio.settings.apiKey = `ark-key`
    request.mockResolvedValueOnce(Response.json({ id: `task-1` }))
    studio.submit(studio.shots[0])
    const job = studio.jobs[0]
    await vi.waitFor(() => expect(job.remoteId).toBe(`task-1`))
    studio.pause(job)
    studio.services.provider = `custom`
    expect(studio.settings.apiKey).toBe(``)
    studio.settings.apiKey = `other-key`
    request.mockResolvedValueOnce(Response.json({ status: `succeeded`, content: { video_url: `https://cdn.example/video.mp4` } }))
    await studio.resume(job)
    expect(request.mock.calls[1][1]?.headers).toMatchObject({ Authorization: `Bearer ark-key` })
    studio.services.provider = `ark`
    studio.settings.endpoint = `https://proxy.example/v1`
    studio.settings.apiKey = `replacement-key`
    job.status = `paused`
    await studio.resume(job)
    expect(job.error).toBe(`ai.video.configRequired`)
    expect(request).toHaveBeenCalledTimes(2)
    studio.$dispose()
  })

  it(`does not persist files or silently switch a missing first frame to text-only generation`, async () => {
    const { scene, useVideoStore } = await import('./aiVideo')
    const studio = useVideoStore()
    studio.append(scene(), `data:image/png;base64,AQ==`)
    expect(studio.shots).toHaveLength(1)
    expect(JSON.stringify(studio.shots)).not.toContain(`base64`)
    const shot = studio.shots[0]
    studio.media.clear()
    expect(() => studio.submit(shot)).toThrow(`ai.video.missing`)
    expect(request).not.toHaveBeenCalled()
    studio.attach(shot, new File([`clip`], `local.mp4`))
    expect(studio.ready(shot)).toBe(true)
    studio.replaceShots([{ prompt: `clouds`, narration: `hello` }])
    expect(studio.media.size).toBe(0)
    expect(studio.ready(studio.shots[0])).toBe(false)
    studio.$dispose()
  })
})
