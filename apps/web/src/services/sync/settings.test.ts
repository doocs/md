import { beforeEach, describe, expect, it, vi } from 'vitest'
import { addPrefix } from '@/storage/prefix'
import { applyRemoteSettings, collectChangedSettings, SYNC_SETTING_KEYS } from './settings'

const { backing, set, remove } = vi.hoisted(() => {
  const backing = new Map<string, string>()
  const set = vi.fn(async (key: string, value: string) => {
    backing.set(key, value)
  })
  const remove = vi.fn(async (key: string) => {
    backing.delete(key)
  })
  return { backing, set, remove }
})

vi.mock(`@/storage/safe-access`, () => ({
  safeGetItem: (key: string) => backing.get(key) ?? null,
  safeRemoveItem: (key: string) => {
    backing.delete(key)
    return true
  },
}))

vi.mock(`@/storage/manager`, () => ({
  store: { set, remove },
}))

const META_KEY = addPrefix(`sync_settings_meta`)
const PENDING_KEY = addPrefix(`sync_settings_pending`)
const key = SYNC_SETTING_KEYS[0]

describe(`collectChangedSettings`, () => {
  beforeEach(() => {
    backing.clear()
    set.mockClear()
  })

  it(`does not record a setting as synced until the push is committed`, async () => {
    backing.set(key, `local`)

    const first = collectChangedSettings()
    expect(first.settings.map(setting => setting.key)).toContain(key)
    expect(set.mock.calls.map(call => call[0])).not.toContain(META_KEY)
    expect(backing.get(PENDING_KEY)).toContain(key)

    const retry = collectChangedSettings()
    expect(retry.settings.map(setting => setting.key)).toContain(key)
    expect(retry.settings.find(setting => setting.key === key)?.updatedAt)
      .toBe(first.settings.find(setting => setting.key === key)?.updatedAt)

    await first.commit()
    expect(backing.get(META_KEY)).toContain(key)

    const done = collectChangedSettings()
    expect(done.settings.map(setting => setting.key)).not.toContain(key)
  })

  it(`picks up a value that changed after a failed push`, async () => {
    backing.set(key, `one`)
    const first = collectChangedSettings()
    await first.commit()

    backing.set(key, `two`)
    const second = collectChangedSettings()
    expect(second.settings.find(setting => setting.key === key)?.value).toBe(`two`)

    const abandoned = collectChangedSettings()
    expect(abandoned.settings.find(setting => setting.key === key)?.value).toBe(`two`)
  })

  it(`does not acknowledge a push after a newer local edit was collected`, async () => {
    backing.set(key, `v1`)
    const first = collectChangedSettings()
    backing.set(key, `v2`)
    const second = collectChangedSettings()

    await first.commit()
    const pending = JSON.parse(backing.get(PENDING_KEY) ?? `{}`) as Record<string, { value: string }>
    expect(pending[key]?.value).toBe(`v2`)
    expect(backing.get(META_KEY) ?? ``).not.toContain(`"v1"`)

    await second.commit()
    const done = collectChangedSettings()
    expect(done.settings.map(setting => setting.key)).not.toContain(key)
  })

  it(`keeps a newer local edit when a lost push is pulled back`, async () => {
    backing.set(key, `v1`)
    const first = collectChangedSettings()
    const pushed = first.settings.find(setting => setting.key === key)
    backing.set(key, `v2`)

    const applied = await applyRemoteSettings([pushed!])
    expect(applied.keys).not.toContain(key)
    expect(backing.get(key)).toBe(`v2`)

    const second = collectChangedSettings()
    const next = second.settings.find(setting => setting.key === key)
    expect(next?.value).toBe(`v2`)
    expect(next?.updatedAt).toBeGreaterThan(pushed!.updatedAt)
  })
})
