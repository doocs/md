<script setup lang="ts">
import type { InspectorTab } from '@/stores/ui'
import { X } from '@lucide/vue'
import { defineAsyncComponent } from 'vue'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useSidebarResize } from '@/composables/useSidebarResize'
import {
  INSPECTOR_MAX_WIDTH,
  INSPECTOR_MIN_WIDTH,
  useUIStore,
  WORKBENCH_MIN_MAIN_WIDTH,
} from '@/stores/ui'
import { loadCssEditor, loadEmojiManagerPanel, loadRightSlider } from './panel-loaders'

const RightSlider = defineAsyncComponent(loadRightSlider)
const CssEditor = defineAsyncComponent(loadCssEditor)
const EmojiManagerPanel = defineAsyncComponent(loadEmojiManagerPanel)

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

const inspectorTabsModel = computed<string | number>({
  get: () => activeInspectorTab.value,
  set: (tab) => {
    if (tab === `style` || tab === `css` || tab === `emoji`)
      uiStore.openInspectorTab(tab)
  },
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
      <Tabs
        v-model="inspectorTabsModel"
        :unmount-on-hide="false"
        class="flex min-h-0 flex-1 flex-col"
      >
        <div class="flex h-10 shrink-0 items-center gap-1 border-b border-border px-2">
          <TabsList class="sidebar-tabs flex h-full min-w-0 flex-1 items-center justify-center rounded-none bg-transparent p-0 text-muted-foreground">
            <TabsTrigger
              v-for="tab in tabs"
              :key="tab.id"
              :value="tab.id"
              class="sidebar-tab relative h-full min-w-0 flex-1 items-center justify-center rounded-none bg-transparent p-0 text-xs font-normal shadow-none transition-colors duration-150 hover:text-foreground data-[state=active]:bg-transparent data-[state=active]:font-medium data-[state=active]:text-foreground data-[state=active]:shadow-none"
            >
              <span class="truncate">{{ tab.label }}</span>
            </TabsTrigger>
          </TabsList>
          <Button
            variant="ghost"
            size="icon"
            class="size-7 shrink-0 rounded-md text-muted-foreground hover:text-foreground"
            :aria-label="t('common.close')"
            :title="t('common.close')"
            @click="uiStore.closeInspector()"
          >
            <X class="size-3.5" />
          </Button>
        </div>

        <div class="relative min-h-0 flex-1 overflow-hidden">
          <TabsContent
            value="style"
            class="tab-panel-content absolute inset-0 mt-0 min-h-0 overflow-hidden ring-offset-0 focus-visible:outline-hidden focus-visible:ring-0 focus-visible:ring-offset-0"
          >
            <RightSlider v-if="hasMountedStyle" />
          </TabsContent>

          <TabsContent
            value="css"
            class="tab-panel-content absolute inset-0 mt-0 min-h-0 overflow-hidden ring-offset-0 focus-visible:outline-hidden focus-visible:ring-0 focus-visible:ring-offset-0"
          >
            <CssEditor v-if="hasMountedCss" embedded />
          </TabsContent>

          <TabsContent
            value="emoji"
            class="tab-panel-content absolute inset-0 mt-0 min-h-0 overflow-hidden ring-offset-0 focus-visible:outline-hidden focus-visible:ring-0 focus-visible:ring-offset-0"
          >
            <EmojiManagerPanel v-if="hasMountedEmoji" embedded />
          </TabsContent>
        </div>
      </Tabs>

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

@media (prefers-reduced-motion: reduce) {
  .sidebar-collapse.sidebar-right-enter-active,
  .sidebar-collapse.sidebar-right-leave-active {
    transition: none;
  }
}
</style>
