<script setup lang="ts">
import { defineAsyncComponent, unref } from 'vue'
import EditorPanel from '@/components/editor/EditorPanel.vue'
import LeftSidebar from '@/components/editor/LeftSidebar.vue'
import PreviewPanel from '@/components/editor/PreviewPanel.vue'
import RightInspector from '@/components/editor/RightInspector.vue'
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

const uiStore = useUIStore()

const {
  isMobile,
  isOpenSidebar,
  isOpenInspector,
  isOpenPostSlider,
  isOpenFolderPanel,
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
  }, 800)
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

const editorPanelConfig = computed(() => {
  const mode = viewMode.value
  if (mode === `preview`)
    return { min: 0, max: 0 }
  if (mode === `edit`)
    return { min: 100, max: 100 }
  if (isMobile.value)
    return { min: 30, max: 70 }
  return { min: 15, max: 85 }
})

const previewPanelConfig = computed(() => {
  const mode = viewMode.value
  if (mode === `edit`)
    return { min: 0, max: 0 }
  if (mode === `preview`)
    return { min: 100, max: 100 }
  if (isMobile.value)
    return { min: 30, max: 70 }
  return { min: 15, max: 85 }
})

const editorResizablePanelRef = ref<InstanceType<typeof ResizablePanel> | null>(null)
const previewResizablePanelRef = ref<InstanceType<typeof ResizablePanel> | null>(null)

type ResizablePanelRef = Ref<InstanceType<typeof ResizablePanel> | null>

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

watch(isMobile, () => {
  nextTick(redistributePanelSizes)
})

onMounted(() => {
  redistributePanelSizes()

  // Warm the deferred chunk after startup so the first panel open is instant.
  if (`requestIdleCallback` in window)
    window.requestIdleCallback(() => void loadEmojiManagerPanel(), { timeout: 2000 })
  else
    setTimeout(() => void loadEmojiManagerPanel(), 600)

  // Warm up the async post-slider chunk while idle: fetches the chunk in prod,
  // and in dev finishes the on-demand transform before the user opens the panel.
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
    <EditorHeader
      @start-copy="startCopy"
      @end-copy="endCopy"
    />

    <main class="container-main flex flex-1 flex-col">
      <div
        class="container-main-section relative flex flex-1 overflow-hidden rounded-[10px] border-x border-b"
      >
        <Transition name="sidebar-left">
          <LeftSidebar v-if="!isMobile && isOpenSidebar" />
        </Transition>

        <ResizablePanelGroup direction="horizontal" class="min-w-0 flex-1">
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

        <Transition name="sidebar-right">
          <RightInspector v-if="!isMobile && isOpenInspector" />
        </Transition>

        <PostSlider v-if="isMobile && isOpenPostSlider" />
        <FolderSourcePanel v-if="isMobile && isOpenFolderPanel" />
        <CssEditor v-if="isMobile" />
        <RightSlider v-if="isMobile" />
        <EmojiManagerPanel v-if="isMobile" />
      </div>

      <UploadImgDialog v-if="isShowUploadImgDialog" @upload-image="handleUploadImage" />

      <TableEditDialog v-if="isShowTableEditDialog" />

      <ImportMarkdownDialog v-if="isShowImportMdDialog" />

      <LocalImageUploadDialog v-if="isShowLocalImageUpload" />

      <FormulaEditorDialog v-if="isShowFormulaEditorDialog" />

      <TemplateDialog v-if="isShowTemplateDialog" />

      <CustomComponentDialog v-if="isShowComponentDialog" />

      <MarketplaceDialog v-if="isShowMarketplaceDialog" />
    </main>

    <Footer />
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
}

.container-main {
  overflow: hidden;
}
</style>
