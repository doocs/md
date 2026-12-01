import { useFolderSourceStore } from '@/stores/folderSource'
import { usePostStore } from '@/stores/post'

interface FileBinding {
  filePath: string
  /** Content the file on disk is known to hold. */
  syncedContent: string
}

/** Sync edits of the post a local folder file was opened into back to that file (debounced). */
export function useFolderFileSync() {
  const postStore = usePostStore()
  const folderStore = useFolderSourceStore()

  const currentFilePath = ref<string | null>(null)
  // The file mirrors the post it was opened into, not whichever post is
  // current: following the current post would overwrite the file with an
  // unrelated article as soon as the user switches posts.
  const boundPostId = ref<string | null>(null)

  let binding: FileBinding | null = null
  let pendingContent: string | null = null
  let syncTimeoutId: ReturnType<typeof setTimeout> | null = null

  const SYNC_DELAY = 1000

  async function performSync(filePath: string, content: string) {
    try {
      await folderStore.writeFile(filePath, content)
    }
    catch (error: any) {
      console.error('文件同步失败:', error)
    }
  }

  function clearSyncTimer() {
    if (syncTimeoutId) {
      clearTimeout(syncTimeoutId)
      syncTimeoutId = null
    }
  }

  function flushPendingSync() {
    clearSyncTimer()
    if (!binding || pendingContent === null)
      return

    const content = pendingContent
    pendingContent = null
    binding.syncedContent = content
    void performSync(binding.filePath, content)
  }

  function scheduleSync(content: string) {
    if (!binding)
      return

    clearSyncTimer()
    if (content === binding.syncedContent) {
      pendingContent = null
      return
    }

    pendingContent = content
    syncTimeoutId = setTimeout(flushPendingSync, SYNC_DELAY)
  }

  /** Bind `filePath` to the current post, or pass `null` to stop syncing. Pending edits of the previous file are written first. */
  function setCurrentFilePath(filePath: string | null) {
    flushPendingSync()

    const post = filePath ? postStore.currentPost : undefined
    if (filePath && post) {
      binding = { filePath, syncedContent: post.content }
      boundPostId.value = post.id
    }
    else {
      binding = null
      boundPostId.value = null
    }
    currentFilePath.value = filePath
  }

  watch(
    () => boundPostId.value ? postStore.getPostById(boundPostId.value)?.content : undefined,
    (content) => {
      if (content != null)
        scheduleSync(content)
    },
  )

  onBeforeUnmount(flushPendingSync)

  return {
    currentFilePath,
    setCurrentFilePath,
  }
}
