<script setup lang="ts">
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
const AIAssistantPanel = createAIPanel(() => import('./chat-box/AIAssistantPanel.vue'))
const AIImageGeneratorPanel = createAIPanel(() => import('./image-generator/AIImageGeneratorPanel.vue'))
const AIVideoPanel = createAIPanel(() => import('./video/AIVideoPanel.vue'))
const panelRetryKey = ref(0)

function retryAIPanel() {
  panelRetryKey.value += 1
}

provide(retryAIPanelKey, retryAIPanel)

const uiStore = useUIStore()
const { aiDialogVisible, aiImageDialogVisible, aiVideoDialogVisible, aiPolishTick } = storeToRefs(uiStore)
const { closeAIPanel } = uiStore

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

const { t } = useI18n()

const toolBoxVisible = ref(false)

watch(aiPolishTick, (tick) => {
  if (!tick)
    return
  toolBoxVisible.value = true
})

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

const currentSelectedText = computed(() => {
  return toolBoxVisible.value ? getSelectedText() : ``
})

onMounted(() => {
  prefetchAIPanels()

  if (store.getSync(`ai_video_jobs`))
    void import('@/stores/aiVideo').then(({ useVideoStore }) => useVideoStore())
})
</script>

<template>
  <!-- Dialogs stay mounted; AI actions now live in the left sidebar. -->
  <div
    v-if="(!isMobile || (isMobile && showEditor))"
    class="editor-ai-toolbar"
  >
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
  display: contents;
}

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
</style>
