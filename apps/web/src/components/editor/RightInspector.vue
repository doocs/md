<script setup lang="ts">
import type { InspectorTab } from '@/stores/ui'
import { X } from '@lucide/vue'
import { defineAsyncComponent } from 'vue'
import { useSidebarResize } from '@/composables/useSidebarResize'
import {
  INSPECTOR_MAX_WIDTH,
  INSPECTOR_MIN_WIDTH,
  useUIStore,
  WORKBENCH_MIN_MAIN_WIDTH,
} from '@/stores/ui'

const RightSlider = defineAsyncComponent(() => import('./RightSlider.vue'))
const CssEditor = defineAsyncComponent(() => import('./CssEditor.vue'))
const EmojiManagerPanel = defineAsyncComponent(() => import('./emoji/EmojiManagerPanel.vue'))

const uiStore = useUIStore()
const { t, locale } = useI18n()
const {
  activeInspectorTab,
  inspectorWidth,
  isOpenSidebar,
  sidebarWidth,
} = storeToRefs(uiStore)
const { width: viewportWidth } = useWindowSize()

const maxInspectorWidth = computed(() => {
  const reserved = (isOpenSidebar.value ? sidebarWidth.value : 0) + WORKBENCH_MIN_MAIN_WIDTH
  return Math.max(INSPECTOR_MIN_WIDTH, Math.min(INSPECTOR_MAX_WIDTH, viewportWidth.value - reserved))
})

const displayWidth = computed(() =>
  Math.min(maxInspectorWidth.value, Math.max(INSPECTOR_MIN_WIDTH, inspectorWidth.value)),
)

const {
  isDragging,
  onKeyDown,
  onPointerDown,
  onPointerEnd,
  onPointerMove,
} = useSidebarResize({
  width: inspectorWidth,
  minWidth: INSPECTOR_MIN_WIDTH,
  maxWidth: INSPECTOR_MAX_WIDTH,
  side: `right`,
  getMaxWidth: () => maxInspectorWidth.value,
})

const tabs = computed<{ id: InspectorTab, label: string }[]>(() => {
  void locale.value
  return [
    { id: `style`, label: t(`header.style`) },
    { id: `css`, label: `CSS` },
    { id: `emoji`, label: t(`header.emoji`) },
  ]
})

const hasMountedStyle = ref(false)
const hasMountedCss = ref(false)
const hasMountedEmoji = ref(false)

watch(activeInspectorTab, (tab) => {
  if (tab === `style`)
    hasMountedStyle.value = true
  else if (tab === `css`)
    hasMountedCss.value = true
  else if (tab === `emoji`)
    hasMountedEmoji.value = true
}, { immediate: true })
</script>

<template>
  <aside
    class="right-inspector sidebar-collapse flex h-full shrink-0 justify-end overflow-hidden"
    :style="{ '--sidebar-width': `${displayWidth}px` }"
    :aria-label="t('header.toggleInspector')"
  >
    <div class="right-inspector-panel relative flex h-full shrink-0 flex-col border-l border-border bg-background">
      <div class="flex h-10 shrink-0 items-center gap-1 border-b border-border px-2">
        <div
          role="tablist"
          class="flex h-full min-w-0 flex-1 items-center"
        >
          <button
            v-for="tab in tabs"
            :key="tab.id"
            type="button"
            role="tab"
            :aria-selected="activeInspectorTab === tab.id"
            class="relative flex h-full min-w-0 flex-1 items-center justify-center px-2 text-xs transition-colors duration-150"
            :class="activeInspectorTab === tab.id
              ? 'text-foreground font-medium'
              : 'text-muted-foreground hover:text-foreground'"
            @click="uiStore.openInspectorTab(tab.id)"
          >
            <span class="truncate">{{ tab.label }}</span>
            <span
              v-if="activeInspectorTab === tab.id"
              class="absolute bottom-0 left-2 right-2 h-[2px] rounded-full bg-primary"
            />
          </button>
        </div>
        <button
          type="button"
          class="inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 hover:bg-accent hover:text-foreground"
          :aria-label="t('common.close')"
          :title="t('common.close')"
          @click="uiStore.closeInspector()"
        >
          <X class="size-3.5" />
        </button>
      </div>

      <div class="relative min-h-0 flex-1 overflow-hidden">
        <Transition name="tab-panel">
          <div
            v-show="activeInspectorTab === 'style'"
            class="absolute inset-0 min-h-0 overflow-hidden"
          >
            <RightSlider v-if="hasMountedStyle" />
          </div>
        </Transition>

        <Transition name="tab-panel">
          <div
            v-show="activeInspectorTab === 'css'"
            class="absolute inset-0 min-h-0 overflow-hidden"
          >
            <CssEditor v-if="hasMountedCss" embedded />
          </div>
        </Transition>

        <Transition name="tab-panel">
          <div
            v-show="activeInspectorTab === 'emoji'"
            class="absolute inset-0 min-h-0 overflow-hidden"
          >
            <EmojiManagerPanel v-if="hasMountedEmoji" embedded />
          </div>
        </Transition>
      </div>

      <div
        role="separator"
        aria-orientation="vertical"
        :aria-label="t('sidebar.resizeInspector')"
        :aria-valuemin="INSPECTOR_MIN_WIDTH"
        :aria-valuemax="maxInspectorWidth"
        :aria-valuenow="displayWidth"
        tabindex="0"
        class="sidebar-resize-handle group absolute inset-y-0 left-0 z-10 w-1.5 cursor-col-resize touch-none select-none outline-none"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @pointerup="onPointerEnd"
        @pointercancel="onPointerEnd"
        @keydown="onKeyDown"
      >
        <span
          class="absolute inset-y-0 left-0 w-0.5 rounded-full bg-transparent transition-colors duration-150"
          :class="isDragging ? 'bg-primary/60' : 'group-hover:bg-border group-focus-visible:bg-primary/50'"
        />
      </div>
    </div>
  </aside>
</template>

<style scoped>
.right-inspector,
.right-inspector-panel {
  width: var(--sidebar-width, 280px);
}

.sidebar-collapse.sidebar-right-enter-active,
.sidebar-collapse.sidebar-right-leave-active {
  transition: width 220ms cubic-bezier(0.16, 1, 0.3, 1);
}

.sidebar-collapse.sidebar-right-enter-from,
.sidebar-collapse.sidebar-right-leave-to {
  width: 0;
}

.tab-panel-enter-active,
.tab-panel-leave-active {
  transition: opacity 160ms ease, transform 160ms cubic-bezier(0.16, 1, 0.3, 1);
}

.tab-panel-enter-from {
  opacity: 0;
  transform: translateY(4px);
}

.tab-panel-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

.tab-panel-leave-active {
  pointer-events: none;
}

@media (prefers-reduced-motion: reduce) {
  .sidebar-collapse.sidebar-right-enter-active,
  .sidebar-collapse.sidebar-right-leave-active,
  .tab-panel-enter-active,
  .tab-panel-leave-active {
    transition: none;
  }
}
</style>
