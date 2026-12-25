<script setup lang="ts">
import type { SidebarTab } from '@/stores/ui'
import { ListTree, Search } from '@lucide/vue'
import { defineAsyncComponent } from 'vue'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useMarkdownOutline } from '@/composables/useMarkdownOutline'
import { useSidebarResize } from '@/composables/useSidebarResize'
import {
  SIDEBAR_MAX_WIDTH,
  SIDEBAR_MIN_WIDTH,
  useUIStore,
  WORKBENCH_MIN_MAIN_WIDTH,
} from '@/stores/ui'
import OutlineList from './OutlineList.vue'
import { loadFolderSourcePanel, loadPostSliderPanel } from './panel-loaders'

const PostSlider = defineAsyncComponent(loadPostSliderPanel)
const FolderSourcePanel = defineAsyncComponent(loadFolderSourcePanel)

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

const sidebarTabsModel = computed<string | number>({
  get: () => (activeSidebarTab.value === `search` ? `posts` : activeSidebarTab.value),
  set: (tab) => {
    if (tab === `posts` || tab === `folder` || tab === `outline`)
      uiStore.openSidebarTab(tab)
  },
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
</script>

<template>
  <aside
    class="left-sidebar sidebar-collapse flex h-full shrink-0 overflow-hidden"
    :style="{ '--sidebar-width': `${displayWidth}px` }"
    :aria-label="t('header.toggleSidebar')"
  >
    <div class="left-sidebar-panel relative flex h-full shrink-0 flex-col border-r border-border bg-background">
      <Tabs
        v-model="sidebarTabsModel"
        :unmount-on-hide="false"
        class="flex min-h-0 flex-1 flex-col"
      >
        <div class="flex h-10 shrink-0 items-center gap-1 border-b border-border px-2">
          <TabsList class="sidebar-tabs flex h-full min-w-0 flex-1 items-center justify-center rounded-none bg-transparent p-0 text-muted-foreground">
            <TabsTrigger
              v-for="tab in textTabs"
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
            role="tab"
            :aria-selected="activeSidebarTab === 'search'"
            class="size-7 shrink-0 rounded-md"
            :class="activeSidebarTab === 'search'
              ? 'bg-primary/10 text-primary hover:bg-primary/10 hover:text-primary'
              : 'text-muted-foreground hover:bg-accent hover:text-foreground'"
            :aria-label="t('common.search')"
            :title="t('common.search')"
            @click="uiStore.openSidebarTab('search')"
          >
            <Search class="size-3.5" />
          </Button>
        </div>

        <div class="relative min-h-0 flex-1 overflow-hidden">
          <TabsContent
            value="posts"
            class="tab-panel-content absolute inset-0 mt-0 min-h-0 overflow-hidden ring-offset-0 focus-visible:outline-hidden focus-visible:ring-0 focus-visible:ring-offset-0"
          >
            <PostSlider
              v-if="hasMountedPosts"
              :search-mode="activeSidebarTab === 'search'"
              @update:search-mode="onSearchModeChange"
            />
          </TabsContent>

          <TabsContent
            value="folder"
            class="tab-panel-content absolute inset-0 mt-0 min-h-0 overflow-hidden ring-offset-0 focus-visible:outline-hidden focus-visible:ring-0 focus-visible:ring-offset-0"
          >
            <FolderSourcePanel v-if="hasMountedFolder" />
          </TabsContent>

          <TabsContent
            value="outline"
            class="tab-panel-content absolute inset-0 mt-0 flex min-h-0 flex-col overflow-hidden ring-offset-0 focus-visible:outline-hidden focus-visible:ring-0 focus-visible:ring-offset-0"
          >
            <OutlineList
              v-if="headings.length"
              :headings="headings"
              :active-heading-line="activeHeadingLine"
              :clamp-lines="2"
              class="min-h-0 flex-1"
              @select="jumpToHeading"
            />
            <div v-else class="flex min-h-0 flex-1 flex-col items-center justify-center gap-2 px-4 py-12 text-center">
              <ListTree class="size-5 text-muted-foreground/40" />
              <p class="text-xs text-muted-foreground">
                {{ t('footer.noHeadings') }}
              </p>
            </div>
          </TabsContent>
        </div>
      </Tabs>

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

@media (prefers-reduced-motion: reduce) {
  .sidebar-collapse.sidebar-left-enter-active,
  .sidebar-collapse.sidebar-left-leave-active {
    transition: none;
  }
}
</style>
