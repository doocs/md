<script setup lang="ts">
import { FileText } from '@lucide/vue'
import { usePostStore } from '@/stores/post'

const { t } = useI18n()
const postStore = usePostStore()
const { currentPost } = storeToRefs(postStore)
</script>

<template>
  <div class="editor-tab-bar flex h-9 shrink-0 items-end border-b border-border px-2">
    <div
      class="flex h-8 max-w-[min(100%,20rem)] items-center gap-1.5 rounded-t-md border border-b-0 border-border bg-background px-3 text-xs text-foreground"
      :title="currentPost?.title || t('layout.currentDocument')"
    >
      <FileText class="size-3.5 shrink-0 text-muted-foreground" />
      <span class="truncate">{{ currentPost?.title || t('layout.currentDocument') }}</span>
    </div>
  </div>
</template>

<style scoped>
.editor-tab-bar {
  background: hsl(var(--titlebar));
}
</style>
