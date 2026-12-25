<script setup lang="ts">
import type { MarkdownHeading } from '@/lib/markdown/headings'
import { ChevronRight, ListTree } from '@lucide/vue'
import OutlineList from '@/components/editor/OutlineList.vue'
import {
  Popover,
  PopoverContent,
  PopoverTrigger as PopoverTriggerPrimitive,
} from '@/components/ui/popover'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'

defineProps<{
  breadcrumbs: MarkdownHeading[]
  headings: MarkdownHeading[]
  activeHeadingLine: number
}>()

const emit = defineEmits<{
  jump: [line: number]
  dismiss: []
}>()

const { t } = useI18n()
const isOutlineOpen = ref(false)
const outlineListRef = ref<InstanceType<typeof OutlineList> | null>(null)

function jumpToHeadingAndClose(line: number) {
  emit(`jump`, line)
  isOutlineOpen.value = false
}

function dismissOutline() {
  isOutlineOpen.value = false
  emit(`dismiss`)
}

watch(isOutlineOpen, (open) => {
  if (!open)
    return
  nextTick(() => outlineListRef.value?.focus())
})
</script>

<template>
  <Popover v-model:open="isOutlineOpen">
    <PopoverTriggerPrimitive as-child>
      <Tooltip>
        <TooltipTrigger as-child>
          <button
            type="button"
            class="ml-1 flex min-w-0 cursor-pointer items-center gap-1.5 rounded px-1 py-0.5 transition-colors hover:bg-accent hover:text-foreground sm:mx-3 sm:px-1.5"
            :aria-label="t('footer.outline')"
            @click="isOutlineOpen = !isOutlineOpen"
          >
            <ListTree class="size-3.5 shrink-0 opacity-60 sm:size-3" />
            <div v-if="breadcrumbs.length" class="hidden min-w-0 items-center gap-0.5 truncate sm:flex">
              <template v-for="(crumb, idx) in breadcrumbs" :key="crumb.line">
                <ChevronRight v-if="idx > 0" class="size-3 shrink-0 opacity-30" />
                <span class="max-w-24 truncate">{{ crumb.title }}</span>
              </template>
            </div>
            <span v-else class="hidden opacity-50 sm:inline">{{ t('footer.outline') }}</span>
          </button>
        </TooltipTrigger>
        <TooltipContent v-if="!isOutlineOpen" side="top" :side-offset="6" class="text-xs text-muted-foreground">
          <p>{{ t('footer.outlineTooltip') }}</p>
        </TooltipContent>
      </Tooltip>
    </PopoverTriggerPrimitive>
    <PopoverContent
      side="top"
      :side-offset="8"
      align="center"
      class="w-72 p-0"
    >
      <div class="flex items-center justify-between border-b px-3 py-2">
        <span class="text-xs font-medium tracking-wide text-muted-foreground">{{ t('footer.outline') }}</span>
        <span class="text-[10px] tabular-nums text-muted-foreground/50">{{ t('footer.headingCount', { count: headings.length }) }}</span>
      </div>
      <OutlineList
        v-if="headings.length > 0"
        ref="outlineListRef"
        :headings="headings"
        :active-heading-line="activeHeadingLine"
        :clamp-lines="1"
        class="max-h-72"
        @select="jumpToHeadingAndClose"
        @dismiss="dismissOutline"
      />
      <div v-else class="px-3 py-8 text-center text-xs text-muted-foreground">
        {{ t('footer.noHeadings') }}
      </div>
    </PopoverContent>
  </Popover>
</template>
