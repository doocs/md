import { useEditorStore } from '@/stores/editor'
import { useFolderSourceStore } from '@/stores/folderSource'
import { usePostStore } from '@/stores/post'

interface FileBinding {
  filePath: string
  postId: string
  /** Content the file on disk is known to hold. Only a successful write advances it. */
  syncedContent: string
}

/** Sync edits of the post a local folder file was opened into back to that file (debounced). */
export function useFolderFileSync() {
  const postStore = usePostStore()
  const folderStore = useFolderSourceStore()
  const editorStore = useEditorStore()

  const currentFilePath = ref<string | null>(null)
  // The file mirrors the post it was opened into, not whichever post is
  // current: following the current post would overwrite the file with an
  // unrelated article as soon as the user switches posts.
  const boundPostId = ref<string | null>(null)

  let binding: FileBinding | null = null
  let syncTimeoutId: ReturnType<typeof setTimeout> | null = null
  let writing: Promise<void> | null = null

  const SYNC_DELAY = 1000

  function write(target: FileBinding, content: string): Promise<void> {
    const run = async () => {
      // Compared only once earlier writes have settled, so content whose
      // write failed still counts as unsaved and is tried again.
      if (content === target.syncedContent)
        return

      try {
        await folderStore.writeFile(target.filePath, content)
        target.syncedContent = content
      }
      catch (error: any) {
        console.error('文件同步失败:', error)
      }
    }

    // One write at a time, so an older one cannot land after a newer one.
    // Start at once when idle: closing the folder drops the handle a deferred
    // write would need.
    const next = writing ? writing.then(run) : run()
    writing = next
    void next.then(() => {
      if (writing === next)
        writing = null
    })
    return next
  }

  function clearSyncTimer() {
    if (syncTimeoutId) {
      clearTimeout(syncTimeoutId)
      syncTimeoutId = null
    }
  }

  /**
   * Write the bound post to its file now. Resolves once every outstanding
   * write has settled. Call it before making another post current: text the
   * editor has not committed yet can only be collected from the current post.
   */
  function flushFileSync(): Promise<void> {
    clearSyncTimer()
    const target = binding
    if (!target)
      return writing ?? Promise.resolve()

    // The editor commits to the current post, so this is only safe while the
    // bound post is the current one.
    if (postStore.currentPostId === target.postId)
      editorStore.flushContentToPostStore()

    const content = postStore.getPostById(target.postId)?.content
    if (content == null)
      return writing ?? Promise.resolve()

    return write(target, content)
  }

  function scheduleSync() {
    clearSyncTimer()
    syncTimeoutId = setTimeout(flushFileSync, SYNC_DELAY)
  }

  /**
   * Bind `filePath` to the current post, or pass `null` to stop syncing.
   * Resolves once the previous file's edits have been written.
   */
  function setCurrentFilePath(filePath: string | null): Promise<void> {
    const flushed = flushFileSync()

    const post = filePath ? postStore.currentPost : undefined
    if (filePath && post) {
      binding = { filePath, postId: post.id, syncedContent: post.content }
      boundPostId.value = post.id
    }
    else {
      binding = null
      boundPostId.value = null
    }
    currentFilePath.value = filePath
    return flushed
  }

  watch(
    () => boundPostId.value ? postStore.getPostById(boundPostId.value)?.content : undefined,
    (content) => {
      if (content != null)
        scheduleSync()
    },
  )

  onBeforeUnmount(() => {
    void flushFileSync()
  })

  return {
    currentFilePath,
    setCurrentFilePath,
    flushFileSync,
  }
}
