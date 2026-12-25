<script setup lang="ts">
import { Clapperboard, Image as ImageIcon, Wand2 } from '@lucide/vue'
import AIIcon from '@/components/icons/AIIcon.vue'
import { useUIStore } from '@/stores/ui'

const { t } = useI18n()
const uiStore = useUIStore()
</script>

<template>
  <div class="flex h-full flex-col overflow-hidden bg-[hsl(var(--sidebar))]">
    <div class="flex h-9 shrink-0 items-center border-b border-border px-3 text-xs font-medium text-muted-foreground">
      {{ t('layout.ai') }}
    </div>
    <div class="flex flex-col gap-1 p-2">
      <button
        type="button"
        class="flex items-center gap-2 rounded-md px-2 py-2 text-left text-sm transition-colors hover:bg-accent"
        @click="uiStore.toggleAIDialog(true)"
      >
        <AIIcon class="size-4" />
        {{ t('layout.openChat') }}
      </button>
      <button
        type="button"
        class="flex items-center gap-2 rounded-md px-2 py-2 text-left text-sm transition-colors hover:bg-accent"
        @click="uiStore.toggleAIImageDialog(true)"
      >
        <ImageIcon class="size-4" />
        {{ t('layout.openImage') }}
      </button>
      <button
        type="button"
        class="flex items-center gap-2 rounded-md px-2 py-2 text-left text-sm transition-colors hover:bg-accent"
        @click="uiStore.openVideo()"
      >
        <Clapperboard class="size-4" />
        {{ t('layout.openVideo') }}
      </button>
      <button
        type="button"
        class="flex items-center gap-2 rounded-md px-2 py-2 text-left text-sm transition-colors hover:bg-accent"
        @click="uiStore.requestAIPolish()"
      >
        <Wand2 class="size-4" />
        {{ t('layout.openPolish') }}
      </button>
    </div>
  </div>
</template>
