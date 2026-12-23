<script setup lang="ts">
import type { SidebarTab } from '@/stores/ui'
import { ListTree, Search } from '@lucide/vue'
import { defineAsyncComponent } from 'vue'
import { useMarkdownOutline } from '@/composables/useMarkdownOutline'
import { useSidebarResize } from '@/composables/useSidebarResize'
import {
  SIDEBAR_MAX_WIDTH,
  SIDEBAR_MIN_WIDTH,
  useUIStore,
  WORKBENCH_MIN_MAIN_WIDTH,
} from '@/stores/ui'

const PostSlider = defineAsyncComponent(() => import('./post-slider/index.vue'))
const FolderSourcePanel = defineAsyncComponent(() => import('./folder-source-panel/index.vue'))

const uiStore = useUIStore()
const { t, locale } = useI18n()
const {
  activeSidebarTab,
  inspectorWidth,
  isOpenInspector,
  sidebarWidth,
} = storeToRefs(uiStore)
const { headings, activeHeadingLine, jumpToHeading } = useMarkdownOutline()
const { width: viewportWidth } = useWindowSize()

const maxSidebarWidth = computed(() => {
  const reserved = (isOpenInspector.value ? inspectorWidth.value : 0) + WORKBENCH_MIN_MAIN_WIDTH
  return Math.max(SIDEBAR_MIN_WIDTH, Math.min(SIDEBAR_MAX_WIDTH, viewportWidth.value - reserved))
})

const displayWidth = computed(() =>
  Math.min(maxSidebarWidth.value, Math.max(SIDEBAR_MIN_WIDTH, sidebarWidth.value)),
)

const {
  isDragging,
  onKeyDown,
  onPointerDown,
  onPointerEnd,
  onPointerMove,
} = useSidebarResize({
  width: sidebarWidth,
  minWidth: SIDEBAR_MIN_WIDTH,
  maxWidth: SIDEBAR_MAX_WIDTH,
  side: `left`,
  getMaxWidth: () => maxSidebarWidth.value,
})

const textTabs = computed<{ id: Exclude<SidebarTab, `search`>, label: string }[]>(() => {
  void locale.value
  return [
    { id: `posts`, label: t(`sidebar.posts`) },
    { id: `folder`, label: t(`sidebar.folder`) },
    { id: `outline`, label: t(`footer.outline`) },
  ]
})

const hasMountedPosts = ref(false)
const hasMountedFolder = ref(false)

watch(activeSidebarTab, (tab) => {
  if (tab === `posts` || tab === `search`)
    hasMountedPosts.value = true
  else if (tab === `folder`)
    hasMountedFolder.value = true
}, { immediate: true })

function onSearchModeChange(enabled: boolean) {
  if (activeSidebarTab.value === `search` || activeSidebarTab.value === `posts`)
    uiStore.openSidebarTab(enabled ? `search` : `posts`)
}

function outlineLevelClass(level: number) {
  if (level <= 1)
    return `font-semibold`
  if (level === 2)
    return `font-medium`
  return ``
}
</script>

<template>
  <aside
    class="left-sidebar sidebar-collapse flex h-full shrink-0 overflow-hidden"
    :style="{ '--sidebar-width': `${displayWidth}px` }"
    :aria-label="t('header.toggleSidebar')"
  >
    <div class="left-sidebar-panel relative flex h-full shrink-0 flex-col border-r border-border bg-background">
      <div class="flex h-10 shrink-0 items-center gap-1 border-b border-border px-2">
        <div
          role="tablist"
          class="flex h-full min-w-0 flex-1 items-center"
        >
          <button
            v-for="tab in textTabs"
            :key="tab.id"
            type="button"
            role="tab"
            :aria-selected="activeSidebarTab === tab.id"
            class="relative flex h-full min-w-0 flex-1 items-center justify-center px-2 text-xs transition-colors duration-150"
            :class="activeSidebarTab === tab.id
              ? 'text-foreground font-medium'
              : 'text-muted-foreground hover:text-foreground'"
            @click="uiStore.openSidebarTab(tab.id)"
          >
            <span class="truncate">{{ tab.label }}</span>
            <span
              v-if="activeSidebarTab === tab.id"
              class="absolute bottom-0 left-2 right-2 h-[2px] rounded-full bg-primary"
            />
          </button>
        </div>
        <button
          type="button"
          role="tab"
          :aria-selected="activeSidebarTab === 'search'"
          class="inline-flex size-7 shrink-0 items-center justify-center rounded-md transition-colors"
          :class="activeSidebarTab === 'search'
            ? 'text-primary bg-primary/10'
            : 'text-muted-foreground hover:bg-accent hover:text-foreground'"
          :aria-label="t('common.search')"
          :title="t('common.search')"
          @click="uiStore.openSidebarTab('search')"
        >
          <Search class="size-3.5" />
        </button>
      </div>

      <div class="relative min-h-0 flex-1 overflow-hidden">
        <Transition name="tab-panel">
          <div
            v-show="activeSidebarTab === 'posts' || activeSidebarTab === 'search'"
            class="absolute inset-0 min-h-0 overflow-hidden"
          >
            <PostSlider
              v-if="hasMountedPosts"
              :search-mode="activeSidebarTab === 'search'"
              @update:search-mode="onSearchModeChange"
            />
          </div>
        </Transition>

        <Transition name="tab-panel">
          <div
            v-show="activeSidebarTab === 'folder'"
            class="absolute inset-0 min-h-0 overflow-hidden"
          >
            <FolderSourcePanel v-if="hasMountedFolder" />
          </div>
        </Transition>

        <Transition name="tab-panel">
          <div
            v-show="activeSidebarTab === 'outline'"
            class="absolute inset-0 flex min-h-0 flex-col"
          >
            <div class="min-h-0 flex-1 overflow-y-auto py-1">
              <div v-if="headings.length">
                <button
                  v-for="item in headings"
                  :key="`${item.line}-${item.level}`"
                  type="button"
                  class="group flex w-full items-start px-2 py-1 text-left text-[13px] transition-colors hover:bg-accent"
                  :class="activeHeadingLine === item.line ? 'bg-accent/60' : ''"
                  :style="{ paddingLeft: `${8 + (item.level - 1) * 16}px` }"
                  :title="item.title"
                  @click="jumpToHeading(item.line)"
                >
                  <span class="line-clamp-2" :class="outlineLevelClass(item.level)">{{ item.title }}</span>
                </button>
              </div>
              <div v-else class="flex flex-col items-center justify-center gap-2 px-4 py-12 text-center">
                <ListTree class="size-5 text-muted-foreground/40" />
                <p class="text-xs text-muted-foreground">
                  {{ t('footer.noHeadings') }}
                </p>
              </div>
            </div>
          </div>
        </Transition>
      </div>

      <div
        role="separator"
        aria-orientation="vertical"
        :aria-label="t('sidebar.resizeSidebar')"
        :aria-valuemin="SIDEBAR_MIN_WIDTH"
        :aria-valuemax="maxSidebarWidth"
        :aria-valuenow="displayWidth"
        tabindex="0"
        class="sidebar-resize-handle group absolute inset-y-0 right-0 z-10 w-1.5 cursor-col-resize touch-none select-none outline-none"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @pointerup="onPointerEnd"
        @pointercancel="onPointerEnd"
        @keydown="onKeyDown"
      >
        <span
          class="absolute inset-y-0 right-0 w-0.5 rounded-full bg-transparent transition-colors duration-150"
          :class="isDragging ? 'bg-primary/60' : 'group-hover:bg-border group-focus-visible:bg-primary/50'"
        />
      </div>
    </div>
  </aside>
</template>

<style scoped>
.left-sidebar,
.left-sidebar-panel {
  width: var(--sidebar-width, 232px);
}

.sidebar-collapse.sidebar-left-enter-active,
.sidebar-collapse.sidebar-left-leave-active {
  transition: width 220ms cubic-bezier(0.16, 1, 0.3, 1);
}

.sidebar-collapse.sidebar-left-enter-from,
.sidebar-collapse.sidebar-left-leave-to {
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
  .sidebar-collapse.sidebar-left-enter-active,
  .sidebar-collapse.sidebar-left-leave-active,
  .tab-panel-enter-active,
  .tab-panel-leave-active {
    transition: none;
  }
}
</style>
