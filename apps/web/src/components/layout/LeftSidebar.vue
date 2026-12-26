<script setup lang="ts">
import { defineAsyncComponent } from 'vue'
import { useUIStore } from '@/stores/ui'
import AISidebarPanel from './AISidebarPanel.vue'
import OutlineSidebar from './OutlineSidebar.vue'

const PostSlider = defineAsyncComponent(() => import('@/components/editor/post-slider/index.vue'))
const FolderSourcePanel = defineAsyncComponent(() => import('@/components/editor/folder-source-panel/index.vue'))

const uiStore = useUIStore()
const { sidebarView } = storeToRefs(uiStore)
</script>

<template>
  <div class="left-sidebar flex h-full min-w-0 flex-col overflow-hidden">
    <PostSlider v-if="sidebarView === 'posts'" />
    <FolderSourcePanel v-else-if="sidebarView === 'folder'" />
    <OutlineSidebar v-else-if="sidebarView === 'outline'" />
    <AISidebarPanel v-else />
  </div>
</template>

<style scoped>
.left-sidebar {
  background: hsl(var(--sidebar));
}
</style>
