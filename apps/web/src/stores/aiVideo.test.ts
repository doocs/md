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

  it(`keeps keys scoped to the original endpoint`, async () => {
    const { useVideoStore } = await import('./aiVideo')
    const studio = useVideoStore()
    studio.settings.apiKey = `ark-key`
    request.mockResolvedValueOnce(Response.json({ id: `task-1` }))
    studio.submit(studio.shots[0])
    const job = studio.jobs[0]
    await vi.waitFor(() => expect(job.remoteId).toBe(`task-1`))
    studio.pause(job)
    studio.settings.endpoint = `https://proxy.example/v1`
    studio.settings.apiKey = `replacement-key`
    job.status = `paused`
    await studio.resume(job)
    expect(job.error).toBe(`ai.video.configRequired`)
    expect(request).toHaveBeenCalledTimes(1)
    studio.$dispose()
  })

  it(`clamps duration and resolution when switching Seedance models`, async () => {
    const { useVideoStore } = await import('./aiVideo')
    const studio = useVideoStore()
    studio.settings.model = `doubao-seedance-2-0-260128`
    studio.settings.duration = 15
    studio.settings.resolution = `480p`
    studio.settings.model = `doubao-seedance-2-6-261215`
    expect(studio.settings.resolution).toBe(`720p`)
    studio.settings.duration = 30
    studio.settings.model = `doubao-seedance-2-0-mini-260615`
    expect(studio.settings.duration).toBe(5)
    studio.$dispose()
  })

  it(`keeps every submitted job in history`, async () => {
    const { scene, useVideoStore } = await import('./aiVideo')
    const studio = useVideoStore()
    studio.settings.apiKey = `ark-key`
    studio.shots[0].prompt = `first clip`
    studio.append(scene({ prompt: `second clip`, narration: `` }))
    request.mockResolvedValue(Response.json({ id: `task` }))
    studio.submit(studio.shots[0])
    studio.submit(studio.shots[1])
    expect(studio.jobs).toHaveLength(2)
    expect(studio.jobs.map(job => job.request.prompt)).toEqual([`second clip`, `first clip`])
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
