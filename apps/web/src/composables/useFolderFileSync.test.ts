import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { effectScope, nextTick, ref, watch } from 'vue'
import { useFolderFileSync } from './useFolderFileSync'

const { postStore, writeFile } = await vi.hoisted(async () => {
  const { reactive } = await import(`vue`)
  interface TestPost { id: string, content: string }
  const postStore = reactive({
    posts: [] as TestPost[],
    currentPostId: ``,
    get currentPost(): TestPost | undefined {
      return this.posts.find(post => post.id === this.currentPostId)
    },
    getPostById(id: string): TestPost | undefined {
      return this.posts.find(post => post.id === id)
    },
  })
  return {
    postStore,
    writeFile: vi.fn(async (_filePath: string, _content: string) => {}),
  }
})

vi.mock(`@/stores/post`, () => ({ usePostStore: () => postStore }))
vi.mock(`@/stores/folderSource`, () => ({ useFolderSourceStore: () => ({ writeFile }) }))

const SYNC_DELAY = 1000
let unmount: () => void
let scope: ReturnType<typeof effectScope>

/** Runs the composable in its own scope so watchers do not outlive the test. */
function mountFolderFileSync(): ReturnType<typeof useFolderFileSync> {
  return scope.run(() => useFolderFileSync())!
}

/** Mirrors folder-source-panel's handleOpenFile: a new post becomes current, then the path is set. */
function openFile(sync: ReturnType<typeof useFolderFileSync>, filePath: string, postId: string, content: string) {
  postStore.posts.push({ id: postId, content })
  postStore.currentPostId = postId
  sync.setCurrentFilePath(filePath)
}

async function edit(postId: string, content: string) {
  postStore.getPostById(postId)!.content = content
  await nextTick()
}

async function settle() {
  await nextTick()
  await vi.advanceTimersByTimeAsync(SYNC_DELAY * 2)
}

describe(`useFolderFileSync`, () => {
  beforeEach(() => {
    vi.useFakeTimers()
    // The composable relies on unplugin-auto-import for these.
    vi.stubGlobal(`ref`, ref)
    vi.stubGlobal(`watch`, watch)
    vi.stubGlobal(`onBeforeUnmount`, (fn: () => void) => {
      unmount = fn
    })
    scope = effectScope()
    postStore.posts = [{ id: `other`, content: `# Unrelated article` }]
    postStore.currentPostId = `other`
    writeFile.mockClear()
  })

  afterEach(() => {
    scope.stop()
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it(`writes edits of the opened file's post back to that file`, async () => {
    const sync = mountFolderFileSync()
    openFile(sync, `notes/a.md`, `a`, `# A`)
    await settle()
    writeFile.mockClear()

    await edit(`a`, `# A edited`)
    await settle()

    expect(writeFile.mock.calls).toEqual([[`notes/a.md`, `# A edited`]])
  })

  it(`never writes another post into the opened file when the user switches posts`, async () => {
    const sync = mountFolderFileSync()
    openFile(sync, `notes/a.md`, `a`, `# A`)
    await settle()
    writeFile.mockClear()

    postStore.currentPostId = `other`
    await settle()
    await edit(`other`, `# Unrelated article, edited`)
    await settle()

    expect(writeFile.mock.calls).toEqual([])
  })

  it(`keeps syncing the opened file after the user returns to its post`, async () => {
    const sync = mountFolderFileSync()
    openFile(sync, `notes/a.md`, `a`, `# A`)
    postStore.currentPostId = `other`
    await settle()
    writeFile.mockClear()

    postStore.currentPostId = `a`
    await edit(`a`, `# A edited`)
    await settle()

    expect(writeFile.mock.calls).toEqual([[`notes/a.md`, `# A edited`]])
  })

  it(`does not rewrite a file that was just opened`, async () => {
    const sync = mountFolderFileSync()
    openFile(sync, `notes/a.md`, `a`, `# A`)
    await settle()

    expect(writeFile.mock.calls).toEqual([])
  })

  it(`saves a pending edit when another file is opened inside the debounce window`, async () => {
    const sync = mountFolderFileSync()
    openFile(sync, `notes/a.md`, `a`, `# A`)
    await settle()
    await edit(`a`, `# A edited`)

    openFile(sync, `notes/b.md`, `b`, `# B`)
    await settle()

    expect(writeFile.mock.calls).toEqual([[`notes/a.md`, `# A edited`]])
  })

  it(`saves a pending edit when the folder is closed or the panel unmounts`, async () => {
    const sync = mountFolderFileSync()
    openFile(sync, `notes/a.md`, `a`, `# A`)
    await settle()

    await edit(`a`, `# A first`)
    sync.setCurrentFilePath(null)
    expect(writeFile.mock.calls).toEqual([[`notes/a.md`, `# A first`]])

    openFile(sync, `notes/b.md`, `b`, `# B`)
    await edit(`b`, `# B edited`)
    unmount()
    expect(writeFile.mock.calls[1]).toEqual([`notes/b.md`, `# B edited`])

    await settle()
    expect(writeFile).toHaveBeenCalledTimes(2)
  })
})
