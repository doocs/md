<script setup lang="ts">
import {
  FolderClosed,
  FolderOpen,
  FolderPlus,
  FolderTree as FolderTreeIcon,
  Loader2,
  RefreshCw,
  X,
} from '@lucide/vue'
import { useFolderFileSync } from '@/composables/useFolderFileSync'
import { useFolderSourceStore } from '@/stores/folderSource'
import { usePostStore } from '@/stores/post'
import { useUIStore } from '@/stores/ui'
import FolderTree from './FolderTree.vue'

const { t } = useI18n()
const folderSourceStore = useFolderSourceStore()
const postStore = usePostStore()
const uiStore = useUIStore()
const { setCurrentFilePath, flushFileSync } = useFolderFileSync()

const { isMobile, isOpenFolderPanel } = storeToRefs(uiStore)

const enableAnimation = ref(false)

watch(isOpenFolderPanel, () => {
  if (isMobile.value) {
    enableAnimation.value = true
  }
})

watch(isMobile, () => {
  enableAnimation.value = false
})

const {
  currentFolderHandle,
  fileTree,
  selectedFilePath,
  isLoading,
  loadError,
  isFileSystemAPISupported,
} = storeToRefs(folderSourceStore)

const expandedPaths = ref<Set<string>>(new Set())

function handleToggleExpand(path: string) {
  if (expandedPaths.value.has(path)) {
    expandedPaths.value.delete(path)
  }
  else {
    expandedPaths.value.add(path)
  }

  expandedPaths.value = new Set(expandedPaths.value)
}

async function handleSelectFolder() {
  await folderSourceStore.selectFolder()
  await nextTick()

  if (fileTree.value.length > 0) {
    expandedPaths.value.add(fileTree.value[0].path)
  }
}

async function handleRefreshFolder() {
  if (currentFolderHandle.value) {
    await folderSourceStore.loadFileTree(currentFolderHandle.value.handle)
  }
}

async function handleCloseFolder() {
  // Unbind first: a pending edit can only be written while the folder handle is still held.
  await setCurrentFilePath(null)
  folderSourceStore.closeFolder()
  expandedPaths.value.clear()
}

async function handleOpenFile(node: any) {
  try {
    const content = await folderSourceStore.readFile(node.path)
    const title = node.name.replace(/\.md$/i, ``)

    // Before addPost: text still in the editor belongs to the post that is current now.
    void flushFileSync()
    postStore.addPost(title)
    postStore.updatePostContent(postStore.currentPostId, content)

    void setCurrentFilePath(node.path)

    toast.success(t('folder.fileLoaded', { name: node.name }))
  }
  catch (error) {
    console.error(t('folder.openFileFailed'), error)
  }
}
</script>

<template>
  <Transition name="fade">
    <div
      v-if="isMobile && isOpenFolderPanel"
      class="mobile-scrim"
      @click="isOpenFolderPanel = false"
    />
  </Transition>

  <div
    class="folder-source-panel h-full flex flex-col"
    :class="{
      'fixed top-0 left-0 z-[var(--z-mobile-drawer)] w-full bg-background border-r border-border shadow-xl': isMobile,
      'animate-slider': isMobile && enableAnimation,
    }"
    :style="isMobile ? { transform: isOpenFolderPanel ? 'translateX(0)' : 'translateX(-100%)' } : undefined"
  >
    <div
      class="panel-header sticky top-0 z-10 shrink-0 border-b border-border bg-background"
      :class="isMobile ? 'pt-[env(safe-area-inset-top,0px)]' : ''"
    >
      <div class="flex h-10 items-center justify-between px-3">
        <h3 class="flex min-w-0 items-center gap-2 truncate text-sm font-semibold">
          <FolderTreeIcon class="h-4 w-4 shrink-0" />
          {{ t('folder.title') }}
        </h3>
        <div class="flex items-center gap-0.5">
          <Button
            v-if="currentFolderHandle"
            variant="ghost"
            size="sm"
            class="h-7 w-7 p-0"
            :title="t('folder.closeFolder')"
            :aria-label="t('folder.closeFolder')"
            @click="handleCloseFolder"
          >
            <FolderClosed class="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            class="h-7 w-7 p-0"
            :title="t('folder.closePanel')"
            :aria-label="t('folder.closePanel')"
            @click="isOpenFolderPanel = false"
          >
            <X class="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      <div class="flex gap-1 px-3 pb-2">
        <Button
          variant="outline"
          size="sm"
          class="h-8 flex-1 text-xs"
          :disabled="isLoading || !isFileSystemAPISupported"
          @click="handleSelectFolder"
        >
          <FolderPlus v-if="!isLoading" class="mr-1 h-3 w-3" />
          <Loader2 v-else class="mr-1 h-3 w-3 animate-spin" />
          {{ t('folder.openFolder') }}
        </Button>

        <Button
          v-if="currentFolderHandle"
          variant="outline"
          size="sm"
          class="h-8 text-xs"
          :disabled="isLoading"
          :aria-label="t('common.refresh')"
          :title="t('common.refresh')"
          :aria-busy="isLoading"
          @click="handleRefreshFolder"
        >
          <RefreshCw class="h-3 w-3" :class="{ 'animate-spin': isLoading }" />
        </Button>
      </div>
    </div>

    <div class="panel-content flex-1 overflow-y-auto p-2">
      <div
        v-if="!isFileSystemAPISupported"
        class="flex flex-col items-center justify-center h-full text-center p-4 text-muted-foreground"
      >
        <FolderClosed class="h-12 w-12 mb-2 opacity-50" />
        <p class="text-sm">
          {{ t('folder.browserUnsupported') }}
        </p>
        <p class="text-xs mt-1">
          {{ t('folder.browserHint') }}
        </p>
      </div>

      <div
        v-else-if="isLoading"
        class="flex flex-col items-center justify-center h-full"
      >
        <Loader2 class="h-8 w-8 animate-spin text-primary" />
        <p class="text-sm text-muted-foreground mt-2">
          {{ t('common.loading') }}
        </p>
      </div>

      <div
        v-else-if="loadError"
        class="flex flex-col items-center justify-center h-full text-center p-4 text-destructive"
      >
        <p class="text-sm">
          {{ loadError }}
        </p>
      </div>

      <div
        v-else-if="!currentFolderHandle"
        class="flex flex-col items-center justify-center h-full text-center p-4 text-muted-foreground"
      >
        <FolderOpen class="h-12 w-12 mb-2 opacity-50" />
        <p class="text-sm">
          {{ t('folder.noFolder') }}
        </p>
        <p class="text-xs mt-1">
          {{ t('folder.noFolderHint') }}
        </p>
      </div>

      <div v-else class="file-tree-container">
        <div class="text-xs text-muted-foreground mb-2 px-2">
          {{ currentFolderHandle.name }}
        </div>
        <FolderTree
          :nodes="fileTree"
          :selected-path="selectedFilePath"
          :expanded-paths="expandedPaths"
          @select="handleOpenFile"
          @toggle-expand="handleToggleExpand"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.folder-source-panel {
  background-color: hsl(var(--background));
}

.panel-content {
  min-height: 0;
}

.file-tree-container {
  min-height: 100%;
}

.animate-slider {
  transition: transform 300ms cubic-bezier(0.16, 1, 0.3, 1);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 200ms ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
