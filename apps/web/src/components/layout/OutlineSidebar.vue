<script setup lang="ts">
import { useEditorStatus } from '@/composables/useEditorStatus'

const { t } = useI18n()
const { allHeadings, activeHeadingLine, jumpToHeading } = useEditorStatus()

function levelClass(level: number) {
  if (level === 1)
    return `font-semibold text-foreground`
  if (level === 2)
    return `font-medium text-foreground/90`
  return `text-muted-foreground`
}
</script>

<template>
  <div class="flex h-full flex-col overflow-hidden bg-[hsl(var(--sidebar))]">
    <div class="flex h-9 shrink-0 items-center border-b border-border px-3 text-xs font-medium text-muted-foreground">
      {{ t('layout.outline') }}
    </div>
    <div class="custom-scroll min-h-0 flex-1 overflow-auto p-2">
      <p v-if="allHeadings.length === 0" class="px-2 py-3 text-xs text-muted-foreground">
        {{ t('footer.noHeadings') }}
      </p>
      <button
        v-for="heading in allHeadings"
        :key="`${heading.line}-${heading.title}`"
        type="button"
        class="flex w-full cursor-pointer items-center rounded-md px-2 py-1.5 text-left text-xs transition-colors hover:bg-accent"
        :class="[
          levelClass(heading.level),
          { 'bg-accent text-foreground': heading.line === activeHeadingLine },
        ]"
        :style="{ paddingLeft: `${8 + (heading.level - 1) * 10}px` }"
        @click="jumpToHeading(heading.line)"
      >
        <span class="truncate">{{ heading.title }}</span>
      </button>
    </div>
  </div>
</template>
