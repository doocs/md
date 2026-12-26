<script setup lang="ts">
import { X } from '@lucide/vue'
import { defineAsyncComponent, unref } from 'vue'
import EditorPanel from '@/components/editor/EditorPanel.vue'
import PreviewPanel from '@/components/editor/PreviewPanel.vue'
import ActivityBar from '@/components/layout/ActivityBar.vue'
import AppTitleBar from '@/components/layout/AppTitleBar.vue'
import EditorTabBar from '@/components/layout/EditorTabBar.vue'
import LeftSidebar from '@/components/layout/LeftSidebar.vue'
import StatusBar from '@/components/layout/StatusBar.vue'
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@/components/ui/resizable'
import { useCursorSync } from '@/composables/useCursorSync'
import { useScrollSync } from '@/composables/useScrollSync'
import { useUIStore } from '@/stores/ui'

const PostSlider = defineAsyncComponent(() => import('@/components/editor/post-slider/index.vue'))
const FolderSourcePanel = defineAsyncComponent(() => import('@/components/editor/folder-source-panel/index.vue'))
const CssEditor = defineAsyncComponent(() => import('@/components/editor/CssEditor.vue'))
const RightSlider = defineAsyncComponent(() => import('@/components/editor/RightSlider.vue'))
const loadEmojiManagerPanel = () => import('@/components/editor/emoji/EmojiManagerPanel.vue')
const EmojiManagerPanel = defineAsyncComponent(loadEmojiManagerPanel)
const UploadImgDialog = defineAsyncComponent(() => import('@/components/editor/dialogs/UploadImgDialog.vue'))
const TableEditDialog = defineAsyncComponent(() => import('@/components/editor/dialogs/TableEditDialog.vue'))
const ImportMarkdownDialog = defineAsyncComponent(() => import('@/components/editor/dialogs/ImportMarkdownDialog.vue'))
const LocalImageUploadDialog = defineAsyncComponent(() => import('@/components/editor/dialogs/LocalImageUploadDialog.vue'))
const FormulaEditorDialog = defineAsyncComponent(() => import('@/components/editor/dialogs/FormulaEditorDialog.vue'))
const TemplateDialog = defineAsyncComponent(() => import('@/components/editor/dialogs/TemplateDialog.vue'))
const CustomComponentDialog = defineAsyncComponent(() => import('@/components/editor/dialogs/CustomComponentDialog.vue'))
const MarketplaceDialog = defineAsyncComponent(() => import('@/components/editor/dialogs/MarketplaceDialog.vue'))

const { t } = useI18n()
const uiStore = useUIStore()

const {
  isMobile,
  sidebarOpen,
  mobileLeftDrawer,
  isOpenPostSlider,
  isOpenFolderPanel,
  rightSidebarView,
  viewMode,
  enableScrollSync,
  isShowUploadImgDialog,
  isShowTableEditDialog,
  isShowImportMdDialog,
  isShowLocalImageUpload,
  isShowFormulaEditorDialog,
  isShowTemplateDialog,
  isShowComponentDialog,
  isShowMarketplaceDialog,
} = storeToRefs(uiStore)

const editorPanelCompRef = ref<InstanceType<typeof EditorPanel> | null>(null)
const previewPanelCompRef = ref<InstanceType<typeof PreviewPanel> | null>(null)

const getEditorView = () => editorPanelCompRef.value?.codeMirrorView ?? null
const getPreviewContainer = () => previewPanelCompRef.value?.previewRef ?? null

const { handlePreviewContentClick } = useCursorSync(getEditorView)

useScrollSync(getEditorView, getPreviewContainer, enableScrollSync)

const backLight = ref(false)
const isCoping = ref(false)
let copyEndTimer: ReturnType<typeof setTimeout> | null = null

function startCopy() {
  backLight.value = true
  isCoping.value = true
}

function endCopy() {
  backLight.value = false
  if (copyEndTimer) {
    clearTimeout(copyEndTimer)
  }
  copyEndTimer = setTimeout(() => {
    isCoping.value = false
    copyEndTimer = null
  }, 160)
}

onUnmounted(() => {
  if (copyEndTimer) {
    clearTimeout(copyEndTimer)
    copyEndTimer = null
  }
})

function handleUploadImage(file: File, cb?: any, applyUrl?: boolean) {
  editorPanelCompRef.value?.uploadImage(file, cb, applyUrl)
}

const LEFT_SIDEBAR_TARGET_SIZE = 20
const RIGHT_SIDEBAR_TARGET_SIZE = 28

const leftSidebarVisible = computed(() => !isMobile.value && sidebarOpen.value)
const rightSidebarVisible = computed(() => !isMobile.value && rightSidebarView.value !== ``)

const leftSidebarTargetSize = computed(() =>
  leftSidebarVisible.value ? LEFT_SIDEBAR_TARGET_SIZE : 0)
const rightSidebarTargetSize = computed(() =>
  rightSidebarVisible.value ? RIGHT_SIDEBAR_TARGET_SIZE : 0)
const hasSidePanel = computed(() =>
  leftSidebarTargetSize.value + rightSidebarTargetSize.value > 0)

const editorPanelConfig = computed(() => {
  const mode = viewMode.value
  if (mode === `preview`) {
    return { min: 0, max: 0 }
  }
  if (mode === `edit`) {
    return hasSidePanel.value ? { min: 30, max: 100 } : { min: 100, max: 100 }
  }
  if (isMobile.value)
    return { min: 30, max: 70 }
  return { min: 15, max: 85 }
})

const previewPanelConfig = computed(() => {
  const mode = viewMode.value
  if (mode === `edit`) {
    return { min: 0, max: 0 }
  }
  if (mode === `preview`) {
    return hasSidePanel.value ? { min: 20, max: 100 } : { min: 100, max: 100 }
  }
  if (isMobile.value)
    return { min: 30, max: 70 }
  return { min: 15, max: 85 }
})

const editorResizablePanelRef = ref<InstanceType<typeof ResizablePanel> | null>(null)
const previewResizablePanelRef = ref<InstanceType<typeof ResizablePanel> | null>(null)
const leftSidebarPanelRef = ref<InstanceType<typeof ResizablePanel> | null>(null)
const rightSidebarPanelRef = ref<InstanceType<typeof ResizablePanel> | null>(null)
const hasMountedEmojiManager = ref(uiStore.isOpenEmojiManager)
const layoutReady = ref(false)

type ResizablePanelRef = Ref<InstanceType<typeof ResizablePanel> | null>

/**
 * Closing a panel on `collapse` unmounts its content and zeroes its constraints
 * while the pointer is still down. Reka keeps dispatching moves after that, so
 * dragging back widens an empty placeholder with no panel content. Defer the
 * close to the end of the drag and only close if the panel stayed collapsed.
 */
function createDragAwareCollapse(panelRef: ResizablePanelRef, close: () => void) {
  const dragging = ref(false)

  function handleDragging(value: boolean) {
    dragging.value = value
    if (value)
      return
    let size = 0
    try {
      size = panelRef.value?.getSize() ?? 0
    }
    catch {
      size = 0
    }
    if (size < 0.01)
      close()
  }

  return { dragging, handleDragging }
}

const {
  dragging: isDraggingLeftSidebar,
  handleDragging: handleLeftSidebarDragging,
} = createDragAwareCollapse(leftSidebarPanelRef, () => {
  if (layoutReady.value)
    uiStore.sidebarOpen = false
})

const {
  dragging: isDraggingRightSidebar,
  handleDragging: handleRightSidebarDragging,
} = createDragAwareCollapse(rightSidebarPanelRef, () => {
  if (layoutReady.value)
    uiStore.setRightSidebarView(``)
})

/**
 * reka-ui's imperative resize() throws when the group layout does not include
 * the panel yet (mount / HMR remount / constraint-change race). Defer past the
 * whole Vue flush with rAF — nextTick still runs inside the flush, where
 * setLayout re-queues SplitterGroup's own update and Vue aborts with
 * "Maximum recursive updates exceeded". Skip no-op resizes so imperative
 * calls cannot start a constraint cascade; a skipped resize is harmless
 * because the min/max/default-size props still drive the layout.
 */
function resizePanelSafely(panelRef: ResizablePanelRef, size: number) {
  requestAnimationFrame(() => {
    try {
      const panel = panelRef.value
      if (!panel || Math.abs(panel.getSize() - size) < 0.01)
        return
      panel.resize(size)
    }
    catch {
      // Panel not registered in the group layout yet; props still apply.
    }
  })
}

function redistributePanelSizes() {
  const leftTarget = leftSidebarTargetSize.value
  const rightTarget = rightSidebarTargetSize.value
  resizePanelSafely(leftSidebarPanelRef, leftTarget)
  resizePanelSafely(rightSidebarPanelRef, rightTarget)

  const mode = viewMode.value
  if (mode === `edit`) {
    resizePanelSafely(editorResizablePanelRef, 100)
    resizePanelSafely(previewResizablePanelRef, 0)
  }
  else if (mode === `preview`) {
    resizePanelSafely(editorResizablePanelRef, 0)
    resizePanelSafely(previewResizablePanelRef, 100)
  }
  else {
    resizePanelSafely(editorResizablePanelRef, 50)
    resizePanelSafely(previewResizablePanelRef, 50)
  }
}

watch(viewMode, redistributePanelSizes)
watch(leftSidebarVisible, redistributePanelSizes)
watch(rightSidebarView, (view) => {
  if (view === `emoji`)
    hasMountedEmojiManager.value = true
  nextTick(redistributePanelSizes)
})

watch(isMobile, () => {
  nextTick(redistributePanelSizes)
})

onMounted(() => {
  redistributePanelSizes()
  requestAnimationFrame(() => {
    layoutReady.value = true
  })

  if (`requestIdleCallback` in window)
    window.requestIdleCallback(() => void loadEmojiManagerPanel(), { timeout: 2000 })
  else
    setTimeout(() => void loadEmojiManagerPanel(), 600)

  const preloadPostSlider = () => { void import('@/components/editor/post-slider/index.vue') }
  if (typeof window.requestIdleCallback === `function`)
    window.requestIdleCallback(() => preloadPostSlider())
  else
    setTimeout(preloadPostSlider, 3000)
})

const isImgLoading = computed(() => unref(editorPanelCompRef.value?.isImgLoading) ?? false)
</script>

<template>
  <div class="editor-shell flex flex-col">
    <Progress v-if="isImgLoading" indeterminate class="absolute left-0 right-0 rounded-none" style="height: 2px;" />
    <AppTitleBar
      @start-copy="startCopy"
      @end-copy="endCopy"
    />

    <main class="container-main flex flex-1 overflow-hidden">
      <ActivityBar v-if="!isMobile" />

      <div class="relative flex min-w-0 flex-1 overflow-hidden">
        <ResizablePanelGroup direction="horizontal">
          <ResizablePanel
            ref="leftSidebarPanelRef"
            class="left-sidebar-panel"
            :class="{ 'is-resizing': isDraggingLeftSidebar }"
            :default-size="0"
            :max-size="leftSidebarVisible ? 36 : 0"
            :min-size="leftSidebarVisible ? 14 : 0"
            collapsible
            :collapsed-size="0"
          >
            <LeftSidebar v-if="leftSidebarVisible" />
          </ResizablePanel>
          <ResizableHandle
            v-show="leftSidebarVisible"
            class="hidden md:block"
            @dragging="handleLeftSidebarDragging"
          />

          <ResizablePanel :min-size="30">
            <div class="flex h-full min-w-0 flex-col">
              <EditorTabBar />
              <ResizablePanelGroup direction="horizontal" class="min-h-0 flex-1">
                <ResizablePanel
                  ref="editorResizablePanelRef"
                  :order="1"
                  :default-size="viewMode === 'preview' ? 0 : viewMode === 'edit' ? 100 : 50"
                  :min-size="editorPanelConfig.min"
                  :max-size="editorPanelConfig.max"
                  collapsible
                  :collapsed-size="0"
                >
                  <EditorPanel ref="editorPanelCompRef" />
                </ResizablePanel>
                <ResizableHandle v-show="viewMode === 'split'" />

                <ResizablePanel
                  ref="previewResizablePanelRef"
                  :order="2"
                  :default-size="viewMode === 'edit' ? 0 : viewMode === 'preview' ? 100 : 50"
                  :min-size="previewPanelConfig.min"
                  :max-size="previewPanelConfig.max"
                  collapsible
                  :collapsed-size="0"
                >
                  <PreviewPanel
                    ref="previewPanelCompRef"
                    :back-light="backLight"
                    :is-coping="isCoping"
                    :on-content-click="handlePreviewContentClick"
                  />
                </ResizablePanel>
              </ResizablePanelGroup>
            </div>
          </ResizablePanel>

          <ResizableHandle
            v-show="rightSidebarVisible"
            class="hidden md:block right-slider-handle"
            @dragging="handleRightSidebarDragging"
          />
          <ResizablePanel
            ref="rightSidebarPanelRef"
            class="right-slider-panel"
            :class="{ 'is-resizing': isDraggingRightSidebar }"
            :default-size="0"
            :min-size="rightSidebarVisible ? 18 : 0"
            :max-size="rightSidebarVisible ? 50 : 0"
            collapsible
            :collapsed-size="0"
          >
            <div class="h-full">
              <RightSlider v-if="rightSidebarVisible && rightSidebarView === 'style'" />
              <CssEditor v-else-if="rightSidebarVisible && rightSidebarView === 'css'" />
              <EmojiManagerPanel
                v-if="!isMobile && hasMountedEmojiManager"
                v-show="rightSidebarView === 'emoji'"
              />
            </div>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>

      <PostSlider v-if="isMobile && isOpenPostSlider" />
      <FolderSourcePanel v-if="isMobile && isOpenFolderPanel" />
      <template v-if="isMobile && (mobileLeftDrawer === 'outline' || mobileLeftDrawer === 'ai')">
        <div
          class="fixed inset-0 z-[var(--z-mobile-scrim)] bg-black/40"
          @click="uiStore.closeMobileLeftDrawer()"
        />
        <div class="fixed inset-y-0 left-0 z-[var(--z-mobile-drawer)] flex w-full flex-col border-r border-border bg-background shadow-xl">
          <div class="flex items-center justify-end border-b border-border px-2 py-1">
            <button
              type="button"
              class="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
              :aria-label="t('common.close')"
              @click="uiStore.closeMobileLeftDrawer()"
            >
              <X class="size-4" />
            </button>
          </div>
          <div class="min-h-0 flex-1">
            <LeftSidebar />
          </div>
        </div>
      </template>
      <CssEditor v-if="isMobile" />
      <RightSlider v-if="isMobile" />
      <EmojiManagerPanel v-if="isMobile" />

      <UploadImgDialog v-if="isShowUploadImgDialog" @upload-image="handleUploadImage" />
      <TableEditDialog v-if="isShowTableEditDialog" />
      <ImportMarkdownDialog v-if="isShowImportMdDialog" />
      <LocalImageUploadDialog v-if="isShowLocalImageUpload" />
      <FormulaEditorDialog v-if="isShowFormulaEditorDialog" />
      <TemplateDialog v-if="isShowTemplateDialog" />
      <CustomComponentDialog v-if="isShowComponentDialog" />
      <MarketplaceDialog v-if="isShowMarketplaceDialog" />
    </main>

    <StatusBar />
  </div>
</template>

<style lang="less" scoped>
@import url('../../assets/less/app.less');
</style>

<style lang="less" scoped>
.editor-shell {
  height: 100%;
  min-width: 100%;
  padding: 0;
  background: hsl(var(--background));
}

.container-main {
  overflow: hidden;
}

.right-slider-panel,
.left-sidebar-panel {
  transition: flex-grow 300ms cubic-bezier(0.16, 1, 0.3, 1);
}

.right-slider-panel.is-resizing,
.left-sidebar-panel.is-resizing {
  transition: none;
}

.right-slider-handle {
  transition: opacity 300ms cubic-bezier(0.16, 1, 0.3, 1);
}
</style>
