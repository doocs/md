import { beforeEach, describe, expect, it, vi } from 'vitest'
import { addPrefix } from '@/storage/prefix'
import { collectChangedSettings, SYNC_SETTING_KEYS } from './settings'

const { backing, set } = vi.hoisted(() => {
  const backing = new Map<string, string>()
  const set = vi.fn(async (key: string, value: string) => {
    backing.set(key, value)
  })
  return { backing, set }
})

vi.mock(`@/storage/safe-access`, () => ({
  safeGetItem: (key: string) => backing.get(key) ?? null,
}))

vi.mock(`@/storage/manager`, () => ({
  store: { set },
}))

const META_KEY = addPrefix(`sync_settings_meta`)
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
    expect(set).not.toHaveBeenCalled()

    const retry = collectChangedSettings()
    expect(retry.settings.map(setting => setting.key)).toContain(key)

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
})
