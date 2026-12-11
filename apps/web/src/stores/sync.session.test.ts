import { beforeAll, describe, expect, it, vi } from 'vitest'

const commit = vi.hoisted(() => vi.fn(async () => {}))
const push = vi.hoisted(() => vi.fn())
const pull = vi.hoisted(() => vi.fn())
const loggedIn = vi.hoisted(() => ({ value: true }))

vi.mock(`@/i18n/translate`, () => ({
  t: (key: string) => key,
}))

vi.mock(`@/lib/post-signature`, () => ({
  postSignature: () => ``,
}))

vi.mock(`@/services/sync/client`, () => ({
  isSyncConfigured: () => true,
}))

vi.mock(`@/services/sync/hydrate`, () => ({
  hydrateSyncedSettings: vi.fn(async () => {}),
}))

vi.mock(`@/services/sync/plan`, () => ({
  isProPlan: () => false,
  SYNC_DEBOUNCE_MS_PRO: 1000,
  SYNC_PRO_ENABLED: false,
}))

vi.mock(`@/services/sync/settings`, () => ({
  applyRemoteSettings: vi.fn(async () => ({ keys: [] })),
  clearSettingsSyncState: vi.fn(),
  collectChangedSettings: () => ({
    settings: [{ key: `locale`, value: `zh-CN`, updatedAt: 1 }],
    commit,
  }),
}))

vi.mock(`@/storage`, () => ({
  store: {
    reactive: (_key: string, initial: unknown) => ({ value: initial }),
  },
}))

vi.mock(`@/storage/safe-access`, () => ({
  safeGetItem: () => null,
  safeRemoveItem: vi.fn(),
  safeSetItem: vi.fn(),
}))

vi.mock(`@/stores/auth`, () => ({
  useAuthStore: () => ({
    isLoggedIn: loggedIn.value,
    user: { plan: `free` },
    syncClient: { pull, push },
  }),
}))

vi.mock(`@/stores/editor`, () => ({
  useEditorStore: () => ({
    flushContentToPostStore: vi.fn(),
  }),
}))

vi.mock(`@/stores/post`, () => ({
  usePostStore: () => ({
    posts: [],
    replacePostsAndPersist: vi.fn(async () => {}),
    persistImmediately: vi.fn(async () => {}),
  }),
}))

describe(`sync session`, () => {
  let useSyncStore: () => {
    sync: () => Promise<void>
    reset: () => void
    status: { value: string }
    lastError: { value: string }
    lastSyncAt: { value: number }
  }

  beforeAll(async () => {
    vi.stubGlobal(`ref`, (value: unknown) => ({ value }))
    vi.stubGlobal(`computed`, (getter: () => unknown) => ({
      get value() {
        return getter()
      },
    }))
    vi.stubGlobal(`watch`, vi.fn())
    vi.stubGlobal(`defineStore`, (_name: string, setup: () => unknown) => () => setup())
    const mod = await import(`./sync`)
    useSyncStore = mod.useSyncStore as unknown as typeof useSyncStore
  })

  it(`does not commit or restore status after logout during a push`, async () => {
    const gates: Array<(value: { cursor: number }) => void> = []
    pull.mockResolvedValue({ documents: [], settings: [], cursor: 1 })
    push.mockImplementation(() => new Promise<{ cursor: number }>((resolve) => {
      gates.push(resolve)
    }))
    commit.mockClear()

    const syncStore = useSyncStore()
    const pending = syncStore.sync()
    await vi.waitFor(() => expect(push).toHaveBeenCalled())

    syncStore.reset()
    expect(syncStore.status.value).toBe(`idle`)
    gates[0]?.({ cursor: 9 })
    await pending

    expect(commit).not.toHaveBeenCalled()
    expect(syncStore.status.value).toBe(`idle`)
    expect(syncStore.lastSyncAt.value).toBe(0)
  })

  it(`does not record an error after logout while a request fails`, async () => {
    let rejectPull: (error: Error) => void = () => {}
    pull.mockImplementation(() => new Promise((_resolve, reject) => {
      rejectPull = reject
    }))
    commit.mockClear()

    const syncStore = useSyncStore()
    const pending = syncStore.sync()
    await vi.waitFor(() => expect(pull).toHaveBeenCalled())

    syncStore.reset()
    rejectPull(new Error(`network`))
    await pending

    expect(syncStore.status.value).toBe(`idle`)
    expect(syncStore.lastError.value).toBe(``)
  })
})
