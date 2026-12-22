<script setup lang="ts">
import { Clapperboard, Image as ImageIcon, Wand2 } from '@lucide/vue'
import { defineAsyncComponent } from 'vue'
import AIIcon from '@/components/icons/AIIcon.vue'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { store } from '@/storage'
import { useEditorStore } from '@/stores/editor'
import { useUIStore } from '@/stores/ui'
import { AIPolishPopover } from './tool-box'

defineProps<{
  isMobile: boolean
  showEditor: boolean
}>()
const AIAssistantPanel = defineAsyncComponent(() => import('./chat-box/AIAssistantPanel.vue'))
const AIImageGeneratorPanel = defineAsyncComponent(() => import('./image-generator/AIImageGeneratorPanel.vue'))
const AIVideoPanel = defineAsyncComponent(() => import('./video/AIVideoPanel.vue'))

const SELECTION_HINT_TIMEOUT_MS = 3000

const uiStore = useUIStore()
const { aiDialogVisible, aiImageDialogVisible, aiVideoDialogVisible } = storeToRefs(uiStore)
const { toggleAIDialog, toggleAIImageDialog, closeAIPanel } = uiStore

// Keep the shell mounted while switching tools.
const aiPanelOpen = computed({
  get: () => aiDialogVisible.value || aiImageDialogVisible.value || aiVideoDialogVisible.value,
  set: (open: boolean) => {
    if (!open)
      closeAIPanel()
  },
})
const aiPanelMode = computed(() => aiVideoDialogVisible.value ? `video` : aiImageDialogVisible.value ? `image` : `chat`)

function focusAIPanelInput() {
  nextTick(() => {
    document.querySelector<HTMLTextAreaElement>(`[data-ai-panel-input]`)?.focus()
  })
}

function onAIPanelAutoFocus(event: Event) {
  // Focus the active panel's composer rather than the dialog's first button.
  event.preventDefault()
  focusAIPanelInput()
}

watch(aiPanelMode, focusAIPanelInput)

const editorStore = useEditorStore()
const { editor } = storeToRefs(editorStore)

const { hasShownAIToolboxHint } = storeToRefs(uiStore)
const { t } = useI18n()

// Toolbar: false = docked strip only, true = expanded with AI icons
const isExpanded = ref(false)

const toolBoxVisible = ref(false)

const showSelectionHint = ref(false)
let selectionHintTimer: NodeJS.Timeout | null = null
let lastSelectedText = ``

function getSelectedText() {
  try {
    if (!editor.value)
      return ``
    const selection = editor.value.state.selection.main
    return editor.value.state.doc.sliceString(selection.from, selection.to).trim()
  }
  catch {
    return ``
  }
}

function checkSelectionAndUpdateHint() {
  if (hasShownAIToolboxHint.value) {
    return
  }

  const selected = getSelectedText()

  if (selected !== lastSelectedText) {
    lastSelectedText = selected

    if (selectionHintTimer) {
      clearTimeout(selectionHintTimer)
      selectionHintTimer = null
    }

    if (selected && !isExpanded.value) {
      showSelectionHint.value = true

      hasShownAIToolboxHint.value = true

      selectionHintTimer = setTimeout(() => {
        showSelectionHint.value = false
      }, SELECTION_HINT_TIMEOUT_MS)
    }
    else {
      showSelectionHint.value = false
    }
  }
}

const hasSelectedText = computed(() => {
  if (!editor.value || !isExpanded.value)
    return false
  return getSelectedText().length > 0
})

const currentSelectedText = computed(() => {
  return toolBoxVisible.value ? getSelectedText() : ``
})

function toggleExpanded() {
  isExpanded.value = !isExpanded.value

  if (isExpanded.value) {
    showSelectionHint.value = false
    if (selectionHintTimer) {
      clearTimeout(selectionHintTimer)
      selectionHintTimer = null
    }
  }
}

function openAIChat() {
  toggleAIDialog(true)
}

function openAIImageGenerator() {
  toggleAIImageDialog(true)
}

function openAIToolBox() {
  toolBoxVisible.value = true
}

onMounted(() => {
  if (store.getSync(`ai_video_jobs`))
    void import('@/stores/aiVideo').then(({ useVideoStore }) => useVideoStore())

  // Use selectionchange instead of polling to detect selection changes
  const handleSelectionChange = () => {
    checkSelectionAndUpdateHint()
  }
  document.addEventListener(`selectionchange`, handleSelectionChange)

  const handleInteraction = (e: Event) => {
    if (!isExpanded.value)
      return

    const target = e.target as Element
    if (!target)
      return

    const toolbar = document.querySelector(`.editor-ai-toolbar`)

    if (toolbar && toolbar.contains(target))
      return

    // Regions that should not collapse the toolbar
    const excludeSelectors = [
      `dialog`,
      `.popover`,
      `.modal`,
      `[role="dialog"]`,
      `nav`,
      `.menu`,
      `.dropdown`,
      `.tooltip`,
      `.floating`,
      `.ai-assistant-panel`,
      `.ai-image-generator-panel`,
    ]

    const shouldNotCollapse = excludeSelectors.some(selector => target.closest(selector))

    if (!shouldNotCollapse) {
      isExpanded.value = false
    }
  }

  document.addEventListener(`click`, handleInteraction, true)
  document.addEventListener(`touchstart`, handleInteraction, true)

  onUnmounted(() => {
    document.removeEventListener(`click`, handleInteraction, true)
    document.removeEventListener(`touchstart`, handleInteraction, true)
    document.removeEventListener(`selectionchange`, handleSelectionChange)

    if (selectionHintTimer) {
      clearTimeout(selectionHintTimer)
      selectionHintTimer = null
    }
  })
})
</script>

<template>
  <!-- @mousedown.prevent keeps editor focus and selection highlight -->
  <div
    v-if="(!isMobile || (isMobile && showEditor))"
    class="editor-ai-toolbar absolute top-1/2 -translate-y-1/2 right-0 z-30 transition-all duration-300 ease-out"
    @mousedown.prevent
  >
    <div
      v-if="!isExpanded"
      role="button"
      tabindex="0"
      class="ai-toolbar-handle w-6 h-16 bg-gradient-to-b from-blue-500/90 to-purple-500/90 hover:from-blue-600/95 hover:to-purple-600/95 dark:from-blue-400/90 dark:to-purple-400/90 dark:hover:from-blue-500/95 dark:hover:to-purple-500/95 backdrop-blur-lg border-l border-y border-blue-300/50 dark:border-blue-600/50 cursor-pointer transition-all duration-200 flex items-center justify-center rounded-l-lg shadow-lg group utools-sidebar-edge"
      :class="{ 'animate-pulse-hint': showSelectionHint }"
      :title="t('ai.toolbar.expand')"
      :aria-label="t('ai.toolbar.expand')"
      :aria-expanded="false"
      @click="toggleExpanded"
      @keydown.enter.prevent="toggleExpanded"
      @keydown.space.prevent="toggleExpanded"
    >
      <AIIcon class="size-[18px] text-white drop-shadow-sm transition-transform duration-200 group-hover:scale-110" />

      <Transition name="hint-fade">
        <div
          v-if="showSelectionHint"
          class="hint-bubble absolute right-full mr-3 px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-500 text-white text-sm font-medium rounded-lg shadow-xl whitespace-nowrap pointer-events-none animate-bounce-gentle z-50"
          style="top: 50%; transform: translateY(-50%);"
        >
          <div class="relative flex items-center gap-2">
            <Wand2 class="h-4 w-4" />
            <span>{{ t('ai.toolbar.openToolboxHint') }}</span>
            <div class="hint-arrow absolute top-1/2 -right-2 -translate-y-1/2 w-0 h-0 border-t-[6px] border-b-[6px] border-l-[6px] border-transparent border-l-purple-500" />
          </div>
        </div>
      </Transition>
    </div>

    <div
      v-else
      class="bg-white/95 dark:bg-gray-900/95 backdrop-blur-lg border-l border-gray-200/50 dark:border-gray-700/50 shadow-lg overflow-hidden transition-all duration-300 w-12 rounded-l-md"
      :style="{ height: 'auto' }"
    >
      <div class="flex flex-col py-2 gap-2">
        <div class="flex flex-col items-center gap-1 px-1">
          <button
            type="button"
            class="group relative w-7 h-7 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-md hover:shadow-lg transform hover:scale-105 active:scale-95 transition-all duration-200 flex items-center justify-center utools-ai-button"
            :title="t('ai.toolbar.assistant')"
            :aria-label="t('ai.toolbar.assistant')"
            @click="openAIChat"
          >
            <AIIcon class="size-[18px]" />
          </button>

          <span class="text-[9px] text-gray-500 dark:text-gray-400 font-medium text-center leading-tight">
            {{ t('ai.toolbar.assistantLabel') }}
          </span>
        </div>

        <div class="mx-1.5">
          <div class="h-px bg-gray-200/50 dark:bg-gray-700/50" />
        </div>

        <div class="flex flex-col items-center gap-1 px-1">
          <button
            type="button"
            class="group relative w-7 h-7 rounded-lg bg-gradient-to-br from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white shadow-md hover:shadow-lg transform hover:scale-105 active:scale-95 transition-all duration-200 flex items-center justify-center utools-ai-button"
            :title="t('ai.toolbar.imageGen')"
            :aria-label="t('ai.toolbar.imageGen')"
            @click="openAIImageGenerator"
          >
            <ImageIcon class="h-4 w-4" />
          </button>

          <span class="text-[9px] text-gray-500 dark:text-gray-400 font-medium text-center leading-tight">
            {{ t('ai.toolbar.imageGenLabel') }}
          </span>
        </div>

        <div class="mx-1.5 h-px bg-gray-200/50 dark:bg-gray-700/50" />
        <div class="flex flex-col items-center gap-1 px-1">
          <button
            type="button"
            class="utools-ai-button flex size-7 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-md transition-transform hover:scale-105"
            :title="t('ai.video.title')"
            :aria-label="t('ai.video.title')"
            @click="uiStore.openVideo()"
          >
            <Clapperboard class="size-4" />
          </button>
          <span class="text-center text-[9px] leading-tight font-medium text-muted-foreground">{{ t('ai.video.title') }}</span>
        </div>

        <div v-if="hasSelectedText && isExpanded" class="mx-1.5">
          <div class="h-px bg-gray-200/50 dark:bg-gray-700/50" />
        </div>

        <div v-if="hasSelectedText && isExpanded" class="flex flex-col items-center gap-1 px-1">
          <button
            type="button"
            class="group relative w-7 h-7 rounded-lg bg-gradient-to-br from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white shadow-md hover:shadow-lg transform hover:scale-105 active:scale-95 transition-all duration-200 flex items-center justify-center utools-ai-button"
            :title="t('ai.toolbar.toolbox')"
            :aria-label="t('ai.toolbar.toolbox')"
            @click="openAIToolBox"
          >
            <Wand2 class="h-4 w-4" />
          </button>

          <span class="text-[9px] text-gray-500 dark:text-gray-400 font-medium text-center leading-tight">
            {{ t('ai.toolbar.toolboxLabel') }}
          </span>
        </div>
      </div>
    </div>

    <Dialog v-model:open="aiPanelOpen">
      <DialogContent
        class="bg-card text-card-foreground flex h-dvh max-h-dvh w-full min-h-0 flex-col overflow-hidden rounded-none shadow-xl sm:h-[80vh] sm:max-h-[80vh] sm:rounded-xl"
        :class="aiPanelMode === 'video' ? 'sm:max-w-3xl' : 'sm:max-w-2xl'"
        @open-auto-focus="onAIPanelAutoFocus"
      >
        <!-- Present before the async panel mounts, or reka-ui warns that the dialog has no name. -->
        <DialogTitle class="sr-only">
          {{ t(`ai.${aiPanelMode}.title`) }}
        </DialogTitle>
        <DialogDescription class="sr-only">
          {{ t(`ai.${aiPanelMode}.description`) }}
        </DialogDescription>
        <Transition name="ai-panel-switch" mode="out-in">
          <AIAssistantPanel v-if="aiPanelMode === 'chat'" key="chat" />
          <AIImageGeneratorPanel v-else-if="aiPanelMode === 'image'" key="image" />
          <AIVideoPanel v-else key="video" />
        </Transition>
      </DialogContent>
    </Dialog>

    <AIPolishPopover
      v-model:open="toolBoxVisible"
      :selected-text="currentSelectedText"
      :is-mobile="isMobile"
    />
  </div>
</template>

<style scoped>
.editor-ai-toolbar {
  z-index: 30;
  contain: layout style;
  pointer-events: auto;
  max-width: calc(100% - 0.5rem);
}

.editor-ai-toolbar > div {
  min-height: fit-content;
}

/* Keep the collapsed handle at the designed hit area; `height: auto` used to collapse it to the icon. */
.editor-ai-toolbar > .ai-toolbar-handle {
  height: 4rem;
}

/* The shared AI shell stays open; only the panel inside cross-fades. */
.ai-panel-switch-enter-active,
.ai-panel-switch-leave-active {
  transition: opacity 0.12s ease;
}

.ai-panel-switch-enter-from,
.ai-panel-switch-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .ai-panel-switch-enter-active,
  .ai-panel-switch-leave-active {
    transition: none;
  }
}

.editor-ai-toolbar .absolute {
  overflow: visible;
}

@keyframes pulse-hint {
  0%,
  100% {
    box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.7);
  }
  50% {
    box-shadow: 0 0 0 8px rgba(59, 130, 246, 0);
  }
}

.animate-pulse-hint {
  animation: pulse-hint 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

@keyframes bounce-gentle {
  0%,
  100% {
    transform: translateX(0);
  }
  50% {
    transform: translateX(-4px);
  }
}

.animate-bounce-gentle {
  animation: bounce-gentle 1s ease-in-out infinite;
}

.hint-fade-enter-active,
.hint-fade-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.hint-fade-enter-from {
  opacity: 0;
  transform: translateX(8px);
}

.hint-fade-leave-to {
  opacity: 0;
  transform: translateX(8px);
}

.hint-fade-enter-to,
.hint-fade-leave-from {
  opacity: 1;
  transform: translateX(0);
}

@media (max-width: 768px) {
  .editor-ai-toolbar {
    transform: translateY(-50%);
    transform-origin: right center;
  }

  .editor-ai-toolbar .lucide,
  .editor-ai-toolbar .ai-icon {
    width: 1.125rem !important; /* h-4.5 w-4.5 */
    height: 1.125rem !important;
  }
}

@media (prefers-reduced-motion: reduce) {
  .transition-all,
  .transform {
    transition: none !important;
  }

  .hover\:scale-105:hover,
  .active\:scale-95:active {
    transform: none !important;
  }

  .backdrop-blur-lg {
    backdrop-filter: none;
  }
}

@media (max-height: 500px) {
  .min-h-\[120px\] {
    min-height: 80px;
  }

  .min-h-\[80px\] {
    min-height: 60px;
  }
}

@supports (backdrop-filter: blur(16px)) {
  .backdrop-blur-lg {
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
  }
}

.bg-gradient-to-br {
  background-attachment: fixed;
}

.group:hover > div {
  animation: fadeIn 0.2s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateX(4px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.is-utools .utools-sidebar-edge {
  background: rgb(0 0 0 / 0.9) !important;
  border-color: rgb(0 0 0 / 0.5) !important;
}

.is-utools .utools-sidebar-edge:hover {
  background: rgb(0 0 0 / 0.95) !important;
}

.is-utools.dark .utools-sidebar-edge {
  background: rgb(255 255 255 / 0.9) !important;
  border-color: rgb(255 255 255 / 0.5) !important;
}

.is-utools.dark .utools-sidebar-edge:hover {
  background: rgb(255 255 255 / 0.95) !important;
}

.is-utools.dark .utools-sidebar-edge svg {
  color: rgb(0 0 0) !important;
}

.is-utools .hint-bubble {
  background: rgb(0 0 0 / 0.9) !important;
  background-image: none !important;
  color: rgb(255 255 255) !important;
}

.is-utools.dark .hint-bubble {
  background: rgb(255 255 255 / 0.9) !important;
  background-image: none !important;
  color: rgb(0 0 0) !important;
}

.is-utools .hint-arrow {
  border-left-color: rgb(0 0 0 / 0.9) !important;
}

.is-utools.dark .hint-arrow {
  border-left-color: rgb(255 255 255 / 0.9) !important;
}

@keyframes pulse-hint-utools {
  0%,
  100% {
    box-shadow: 0 0 0 0 rgba(0, 0, 0, 0.7);
  }
  50% {
    box-shadow: 0 0 0 8px rgba(0, 0, 0, 0);
  }
}

@keyframes pulse-hint-utools-dark {
  0%,
  100% {
    box-shadow: 0 0 0 0 rgba(255, 255, 255, 0.7);
  }
  50% {
    box-shadow: 0 0 0 8px rgba(255, 255, 255, 0);
  }
}

.is-utools .animate-pulse-hint {
  animation: pulse-hint-utools 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

.is-utools.dark .animate-pulse-hint {
  animation: pulse-hint-utools-dark 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

.is-utools .utools-ai-button {
  background: rgb(0 0 0 / 0.85) !important;
  background-image: none !important;
}

.is-utools .utools-ai-button:hover {
  background: rgb(0 0 0 / 0.95) !important;
  background-image: none !important;
}

.is-utools.dark .utools-ai-button {
  background: rgb(255 255 255 / 0.85) !important;
  background-image: none !important;
  color: rgb(0 0 0) !important;
}

.is-utools.dark .utools-ai-button:hover {
  background: rgb(255 255 255 / 0.95) !important;
  background-image: none !important;
}

.is-utools.dark .utools-ai-button svg {
  color: rgb(0 0 0) !important;
}
</style>
