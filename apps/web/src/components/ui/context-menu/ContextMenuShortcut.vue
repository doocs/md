<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { formatShortcutLabel } from '@md/shared/configs'
import { cn } from '@/lib/utils'

const props = defineProps<{
  class?: HTMLAttributes[`class`]
  keys?: readonly string[]
  join?: string
}>()
</script>

<template>
  <span :class="cn('ml-auto hidden pl-6 text-xs font-normal tracking-normal text-muted-foreground md:inline', props.class)">
    <slot>{{ props.keys ? formatShortcutLabel(props.keys, props.join) : '' }}</slot>
  </span>
</template>
