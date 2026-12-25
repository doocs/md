<script setup lang="ts">
import EditorHeader from '@/components/editor/editor-header/index.vue'

defineEmits([`startCopy`, `endCopy`])
</script>

<template>
  <EditorHeader
    @start-copy="$emit('startCopy')"
    @end-copy="$emit('endCopy')"
  />
</template>
