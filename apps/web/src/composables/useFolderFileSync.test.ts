import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { effectScope, nextTick, ref, watch } from 'vue'
import { useFolderFileSync } from './useFolderFileSync'

const { postStore, writeFile, editor } = await vi.hoisted(async () => {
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
  /** Stands in for EditorPanel: typed text reaches the current post only when it is committed. */
  const editor = {
    uncommitted: null as string | null,
    flushContentToPostStore: vi.fn(() => {
      if (editor.uncommitted !== null && postStore.currentPost)
        postStore.currentPost.content = editor.uncommitted
      editor.uncommitted = null
    }),
  }
  return {
    postStore,
    editor,
    writeFile: vi.fn(async (_filePath: string, _content: string) => {}),
  }
})

vi.mock(`@/stores/post`, () => ({ usePostStore: () => postStore }))
vi.mock(`@/stores/folderSource`, () => ({ useFolderSourceStore: () => ({ writeFile }) }))
vi.mock(`@/stores/editor`, () => ({ useEditorStore: () => editor }))

const SYNC_DELAY = 1000
let unmount: () => void
let scope: ReturnType<typeof effectScope>

/** Runs the composable in its own scope so watchers do not outlive the test. */
function mountFolderFileSync(): ReturnType<typeof useFolderFileSync> {
  return scope.run(() => useFolderFileSync())!
}

/** Mirrors folder-source-panel's handleOpenFile: flush, a new post becomes current, then the path is set. */
function openFile(sync: ReturnType<typeof useFolderFileSync>, filePath: string, postId: string, content: string) {
  void sync.flushFileSync()
  postStore.posts.push({ id: postId, content })
  postStore.currentPostId = postId
  void sync.setCurrentFilePath(filePath)
}

/** A write whose outcome the test decides. */
function deferredWrite() {
  let resolve!: () => void
  let reject!: (error: Error) => void
  const promise = new Promise<void>((res, rej) => {
    resolve = res
    reject = rej
  })
  writeFile.mockImplementationOnce(() => promise)
  return { resolve, reject }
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
    writeFile.mockReset()
    writeFile.mockImplementation(async () => {})
    editor.uncommitted = null
    editor.flushContentToPostStore.mockClear()
    vi.spyOn(console, `error`).mockImplementation(() => {})
  })

  afterEach(() => {
    scope.stop()
    vi.restoreAllMocks()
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
    void sync.setCurrentFilePath(null)
    expect(writeFile.mock.calls).toEqual([[`notes/a.md`, `# A first`]])

    openFile(sync, `notes/b.md`, `b`, `# B`)
    await edit(`b`, `# B edited`)
    unmount()
    expect(writeFile.mock.calls[1]).toEqual([`notes/b.md`, `# B edited`])

    await settle()
    expect(writeFile).toHaveBeenCalledTimes(2)
  })

  it(`saves text the editor has not committed yet when another file is opened`, async () => {
    const sync = mountFolderFileSync()
    openFile(sync, `notes/a.md`, `a`, `# A`)
    await settle()

    editor.uncommitted = `# A typed a moment ago`
    openFile(sync, `notes/b.md`, `b`, `# B`)
    await settle()

    expect(writeFile.mock.calls).toEqual([[`notes/a.md`, `# A typed a moment ago`]])
    expect(postStore.getPostById(`b`)!.content).toBe(`# B`)
  })

  it(`saves text the editor has not committed yet when the folder is closed or the panel unmounts`, async () => {
    const sync = mountFolderFileSync()
    openFile(sync, `notes/a.md`, `a`, `# A`)
    await settle()

    editor.uncommitted = `# A typed a moment ago`
    await sync.setCurrentFilePath(null)
    expect(writeFile.mock.calls).toEqual([[`notes/a.md`, `# A typed a moment ago`]])

    openFile(sync, `notes/b.md`, `b`, `# B`)
    await settle()
    editor.uncommitted = `# B typed a moment ago`
    unmount()
    expect(writeFile.mock.calls[1]).toEqual([`notes/b.md`, `# B typed a moment ago`])
  })

  it(`does not commit the editor while a post other than the opened file's is current`, async () => {
    const sync = mountFolderFileSync()
    openFile(sync, `notes/a.md`, `a`, `# A`)
    postStore.currentPostId = `other`
    await settle()

    editor.uncommitted = `# Unrelated article, typed a moment ago`
    await sync.setCurrentFilePath(null)

    expect(editor.flushContentToPostStore).not.toHaveBeenCalled()
    expect(writeFile.mock.calls).toEqual([])
  })

  it(`writes again after a failed write, even when the content returns to what failed`, async () => {
    const sync = mountFolderFileSync()
    openFile(sync, `notes/a.md`, `a`, `# A`)
    await settle()

    writeFile.mockRejectedValueOnce(new Error(`disk full`))
    await edit(`a`, `# A edited`)
    await settle()
    expect(writeFile.mock.calls).toEqual([[`notes/a.md`, `# A edited`]])
    writeFile.mockClear()

    await edit(`a`, `# A edited again`)
    await edit(`a`, `# A edited`)
    await settle()

    expect(writeFile.mock.calls).toEqual([[`notes/a.md`, `# A edited`]])
  })

  it(`retries a failed write when the folder is closed`, async () => {
    const sync = mountFolderFileSync()
    openFile(sync, `notes/a.md`, `a`, `# A`)
    await settle()

    writeFile.mockRejectedValueOnce(new Error(`disk full`))
    await edit(`a`, `# A edited`)
    await settle()
    writeFile.mockClear()

    await sync.setCurrentFilePath(null)

    expect(writeFile.mock.calls).toEqual([[`notes/a.md`, `# A edited`]])
  })

  it(`starts the next write only after the one in progress has finished`, async () => {
    const sync = mountFolderFileSync()
    openFile(sync, `notes/a.md`, `a`, `# A`)
    await settle()

    const first = deferredWrite()
    await edit(`a`, `# A first`)
    await settle()
    await edit(`a`, `# A second`)
    await settle()
    expect(writeFile.mock.calls).toEqual([[`notes/a.md`, `# A first`]])

    first.resolve()
    await settle()
    expect(writeFile.mock.calls).toEqual([
      [`notes/a.md`, `# A first`],
      [`notes/a.md`, `# A second`],
    ])
  })

  it(`restores the file when the post returns to its saved content while a write is in progress`, async () => {
    const sync = mountFolderFileSync()
    openFile(sync, `notes/a.md`, `a`, `# A`)
    await settle()

    const first = deferredWrite()
    await edit(`a`, `# A edited`)
    await settle()
    await edit(`a`, `# A`)
    first.resolve()
    await settle()

    expect(writeFile.mock.calls).toEqual([
      [`notes/a.md`, `# A edited`],
      [`notes/a.md`, `# A`],
    ])
  })

  it(`resolves setCurrentFilePath(null) only after the last write has finished`, async () => {
    const sync = mountFolderFileSync()
    openFile(sync, `notes/a.md`, `a`, `# A`)
    await settle()

    const write = deferredWrite()
    await edit(`a`, `# A edited`)
    let closed = false
    void sync.setCurrentFilePath(null).then(() => {
      closed = true
    })
    await settle()
    expect(closed).toBe(false)

    write.resolve()
    await settle()
    expect(closed).toBe(true)
  })
})
