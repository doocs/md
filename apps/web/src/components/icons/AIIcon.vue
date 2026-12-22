<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from '@/lib/utils'

const props = defineProps<{
  class?: HTMLAttributes[`class`]
}>()
</script>

<template>
  <svg
    :class="cn('ai-icon shrink-0', props.class)"
    viewBox="0 0 24 24"
    fill="currentColor"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <!-- Main sparkle plus a smaller companion reads as AI at 16–18px. -->
    <path d="M10.4 2.8C10.65 8.55 12.35 10.25 18.1 10.5 12.35 10.75 10.65 12.45 10.4 18.2 10.15 12.45 8.45 10.75 2.7 10.5 8.45 10.25 10.15 8.55 10.4 2.8Z" />
    <path d="M18.55 15.15C18.66 17.05 19.15 17.54 21.05 17.65 19.15 17.76 18.66 18.25 18.55 20.15 18.44 18.25 17.95 17.76 16.05 17.65 17.95 17.54 18.44 17.05 18.55 15.15Z" />
  </svg>
</template>
