<script setup lang="ts">
import type { InspectorTab } from '@/stores/ui'
import { X } from '@lucide/vue'
import { defineAsyncComponent } from 'vue'
import { useUIStore } from '@/stores/ui'

const RightSlider = defineAsyncComponent(() => import('./RightSlider.vue'))
const CssEditor = defineAsyncComponent(() => import('./CssEditor.vue'))
const EmojiManagerPanel = defineAsyncComponent(() => import('./emoji/EmojiManagerPanel.vue'))

const uiStore = useUIStore()
const { t, locale } = useI18n()
const { activeInspectorTab } = storeToRefs(uiStore)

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
    class="right-inspector sidebar-collapse flex h-full w-[280px] shrink-0 justify-end overflow-hidden"
    :aria-label="t('header.toggleInspector')"
  >
    <div class="flex h-full w-[280px] shrink-0 flex-col border-l border-border bg-background">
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
        <div v-show="activeInspectorTab === 'style'" class="h-full min-h-0 overflow-hidden">
          <RightSlider v-if="hasMountedStyle" />
        </div>
        <div v-show="activeInspectorTab === 'css'" class="h-full min-h-0 overflow-hidden">
          <CssEditor v-if="hasMountedCss" embedded />
        </div>
        <div v-show="activeInspectorTab === 'emoji'" class="h-full min-h-0 overflow-hidden">
          <EmojiManagerPanel v-if="hasMountedEmoji" embedded />
        </div>
      </div>
    </div>
  </aside>
</template>

<style scoped>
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
