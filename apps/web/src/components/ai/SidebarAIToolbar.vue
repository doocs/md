<script setup lang="ts">
import { Clapperboard, Image as ImageIcon, Wand2 } from '@lucide/vue'
import AIIcon from '@/components/icons/AIIcon.vue'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { store } from '@/storage'
import { useEditorStore } from '@/stores/editor'
import { useUIStore } from '@/stores/ui'
import { createAIPanel, prefetchAIPanels } from './createAIPanel'
import { retryAIPanelKey } from './retryAIPanel'
import { AIPolishPopover } from './tool-box'

defineProps<{
  isMobile: boolean
  showEditor: boolean
}>()

const emit = defineEmits<{
  expandedChange: [expanded: boolean]
}>()

const AIAssistantPanel = createAIPanel(() => import('./chat-box/AIAssistantPanel.vue'))
const AIImageGeneratorPanel = createAIPanel(() => import('./image-generator/AIImageGeneratorPanel.vue'))
const AIVideoPanel = createAIPanel(() => import('./video/AIVideoPanel.vue'))
const panelRetryKey = ref(0)

function retryAIPanel() {
  panelRetryKey.value += 1
}

provide(retryAIPanelKey, retryAIPanel)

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
  const mode = aiPanelMode.value
  // Panel switches use an out-in transition, so the leaving panel still owns
  // `[data-ai-panel-input]` for a short time. Focus only the incoming panel.
  const deadline = performance.now() + 2000
  const tryFocus = () => {
    if (!aiPanelOpen.value || aiPanelMode.value !== mode)
      return
    const input = document.querySelector<HTMLTextAreaElement>(`[data-ai-panel="${mode}"] [data-ai-panel-input]`)
    if (input) {
      input.focus()
      return
    }
    if (performance.now() < deadline)
      requestAnimationFrame(tryFocus)
  }

  nextTick(tryFocus)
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

watch(isExpanded, (expanded) => {
  emit(`expandedChange`, expanded)
}, { immediate: true })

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
  prefetchAIPanels()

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
    class="editor-ai-toolbar absolute top-1/2 -translate-y-1/2 right-0 z-[var(--z-toolbar)] transition-all duration-300 ease-out"
    @mousedown.prevent
  >
    <div
      v-if="!isExpanded"
      role="button"
      tabindex="0"
      class="ai-toolbar-handle group flex h-16 w-6 cursor-pointer items-center justify-center rounded-l-lg border-y border-l border-blue-300/50 bg-gradient-to-b from-blue-500/90 to-purple-500/90 shadow-lg backdrop-blur-lg transition-all duration-200 hover:from-blue-600/95 hover:to-purple-600/95 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:border-blue-600/50 dark:from-blue-400/90 dark:to-purple-400/90 dark:hover:from-blue-500/95 dark:hover:to-purple-500/95 utools-sidebar-edge"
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
          class="hint-bubble pointer-events-none absolute top-1/2 right-full z-[var(--z-menu)] mr-3 -translate-y-1/2 animate-bounce-gentle whitespace-nowrap rounded-lg bg-gradient-to-r from-blue-500 to-purple-500 px-4 py-2 text-sm font-medium text-white shadow-xl"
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
      class="ai-toolbar-rail w-12 overflow-hidden rounded-l-md border-l border-border/50 bg-card/95 shadow-lg backdrop-blur-lg transition-all duration-300"
    >
      <div class="flex flex-col py-2 gap-2">
        <div class="flex flex-col items-center gap-1 px-1">
          <button
            type="button"
            class="ai-toolbar-action ai-toolbar-action-assistant utools-ai-button"
            :title="t('ai.toolbar.assistant')"
            :aria-label="t('ai.toolbar.assistant')"
            @click="openAIChat"
          >
            <AIIcon class="size-[18px]" />
          </button>

          <span class="text-center text-[10px] leading-tight font-medium text-muted-foreground">
            {{ t('ai.toolbar.assistantLabel') }}
          </span>
        </div>

        <div class="mx-1.5">
          <div class="h-px bg-border/50" />
        </div>

        <div class="flex flex-col items-center gap-1 px-1">
          <button
            type="button"
            class="ai-toolbar-action ai-toolbar-action-image utools-ai-button"
            :title="t('ai.toolbar.imageGen')"
            :aria-label="t('ai.toolbar.imageGen')"
            @click="openAIImageGenerator"
          >
            <ImageIcon class="h-4 w-4" />
          </button>

          <span class="text-center text-[10px] leading-tight font-medium text-muted-foreground">
            {{ t('ai.toolbar.imageGenLabel') }}
          </span>
        </div>

        <div class="mx-1.5 h-px bg-border/50" />
        <div class="flex flex-col items-center gap-1 px-1">
          <button
            type="button"
            class="ai-toolbar-action ai-toolbar-action-video utools-ai-button"
            :title="t('ai.video.title')"
            :aria-label="t('ai.video.title')"
            @click="uiStore.openVideo()"
          >
            <Clapperboard class="size-4" />
          </button>
          <span class="text-center text-[10px] leading-tight font-medium text-muted-foreground">{{ t('ai.toolbar.videoLabel') }}</span>
        </div>

        <div v-if="hasSelectedText && isExpanded" class="mx-1.5">
          <div class="h-px bg-border/50" />
        </div>

        <div v-if="hasSelectedText && isExpanded" class="flex flex-col items-center gap-1 px-1">
          <button
            type="button"
            class="ai-toolbar-action ai-toolbar-action-toolbox utools-ai-button"
            :title="t('ai.toolbar.toolbox')"
            :aria-label="t('ai.toolbar.toolbox')"
            @click="openAIToolBox"
          >
            <Wand2 class="h-4 w-4" />
          </button>

          <span class="text-center text-[10px] leading-tight font-medium text-muted-foreground">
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
          <AIAssistantPanel v-if="aiPanelMode === 'chat'" :key="`chat-${panelRetryKey}`" />
          <AIImageGeneratorPanel v-else-if="aiPanelMode === 'image'" :key="`image-${panelRetryKey}`" />
          <AIVideoPanel v-else :key="`video-${panelRetryKey}`" />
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
  z-index: var(--z-toolbar);
  pointer-events: auto;
  max-width: calc(100% - 0.5rem);
}

.ai-toolbar-action {
  display: flex;
  width: 2rem;
  height: 2rem;
  align-items: center;
  justify-content: center;
  border-radius: 0.5rem;
  color: white;
  box-shadow: 0 1px 2px hsl(var(--foreground) / 0.12);
  transition: transform 0.2s ease, filter 0.2s ease;
}

.ai-toolbar-action-assistant {
  background: linear-gradient(to bottom right, #3b82f6, #2563eb);
}

.ai-toolbar-action-image {
  background: linear-gradient(to bottom right, #a855f7, #9333ea);
}

.ai-toolbar-action-video {
  background: linear-gradient(to bottom right, #6366f1, #4f46e5);
}

.ai-toolbar-action-toolbox {
  background: linear-gradient(to bottom right, #22c55e, #16a34a);
}

.ai-toolbar-action:hover {
  transform: scale(1.05);
  filter: brightness(0.95);
}

.ai-toolbar-action:active {
  transform: scale(0.95);
}

.ai-toolbar-action:focus-visible {
  outline: none;
  box-shadow: 0 0 0 2px hsl(var(--background)), 0 0 0 4px hsl(var(--ring));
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
  .editor-ai-toolbar,
  .ai-toolbar-handle,
  .ai-toolbar-action,
  .ai-toolbar-rail {
    transition: none;
  }

  .ai-toolbar-action:hover,
  .ai-toolbar-action:active,
  .ai-toolbar-handle .ai-icon {
    transform: none;
  }

  .backdrop-blur-lg {
    backdrop-filter: none;
  }
}

@supports (backdrop-filter: blur(16px)) {
  .backdrop-blur-lg {
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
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
