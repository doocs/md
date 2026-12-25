<script setup lang="ts">
import type { SidebarView } from '@/stores/ui'
import { FileText, FolderTree, ListTree, Settings } from '@lucide/vue'
import AIIcon from '@/components/icons/AIIcon.vue'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { useUIStore } from '@/stores/ui'

const { t, locale } = useI18n()
const uiStore = useUIStore()
const { sidebarOpen, sidebarView, showAIToolbox } = storeToRefs(uiStore)

const items = computed(() => {
  void locale.value
  return [
    { id: `posts` as const, icon: FileText, label: t(`layout.posts`) },
    { id: `folder` as const, icon: FolderTree, label: t(`layout.folder`) },
    { id: `outline` as const, icon: ListTree, label: t(`layout.outline`) },
    ...(showAIToolbox.value ? [{ id: `ai` as const, icon: AIIcon, label: t(`layout.ai`) }] : []),
  ]
})

function isActive(view: SidebarView) {
  return sidebarOpen.value && sidebarView.value === view
}
</script>

<template>
  <nav
    class="activity-bar flex h-full w-12 shrink-0 flex-col items-center border-r border-border py-2"
    :aria-label="t('layout.activityBar')"
  >
    <TooltipProvider :delay-duration="300">
      <div class="flex flex-1 flex-col items-center gap-1">
        <Tooltip v-for="item in items" :key="item.id">
          <TooltipTrigger as-child>
            <button
              type="button"
              class="flex size-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              :class="{ 'bg-accent text-foreground': isActive(item.id) }"
              :aria-label="item.label"
              :aria-pressed="isActive(item.id)"
              @click="uiStore.toggleSidebarView(item.id)"
            >
              <component :is="item.icon" class="size-4" />
            </button>
          </TooltipTrigger>
          <TooltipContent side="right" :side-offset="8" class="text-xs">
            {{ item.label }}
          </TooltipContent>
        </Tooltip>
      </div>

      <Tooltip>
        <TooltipTrigger as-child>
          <button
            type="button"
            class="flex size-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            :aria-label="t('layout.settings')"
            @click="uiStore.toggleShowPreferencesDialog(true)"
          >
            <Settings class="size-4" />
          </button>
        </TooltipTrigger>
        <TooltipContent side="right" :side-offset="8" class="text-xs">
          {{ t('layout.settings') }}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  </nav>
</template>

<style scoped>
.activity-bar {
  background: hsl(var(--activity-bar));
}
</style>
