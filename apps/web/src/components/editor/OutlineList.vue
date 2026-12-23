<script setup lang="ts">
import type { MarkdownHeading } from '@/lib/markdown/headings'
import {
  findOutlineFocusIndex,
  moveOutlineFocusIndex,
} from '@/lib/markdown/headingNavigation'

const props = withDefaults(defineProps<{
  headings: MarkdownHeading[]
  activeHeadingLine: number
  clampLines?: 1 | 2
}>(), {
  clampLines: 2,
})

const emit = defineEmits<{
  select: [line: number]
  dismiss: []
}>()

const containerRef = ref<HTMLElement | null>(null)
const outlineFocusIndex = ref(-1)
const isFocused = ref(false)

const clampClass = computed(() => props.clampLines === 1 ? `line-clamp-1` : `line-clamp-2`)

function getOutlineLevelClass(level: number) {
  if (level === 1)
    return `font-semibold text-foreground`
  if (level === 2)
    return `font-medium text-foreground/90`
  return `text-muted-foreground`
}

function syncOutlineFocusIndex() {
  outlineFocusIndex.value = findOutlineFocusIndex(props.headings, props.activeHeadingLine)
}

function getOutlineItemElement(index: number) {
  return containerRef.value?.querySelector<HTMLElement>(`[data-outline-index="${index}"]`) ?? null
}

function scrollOutlineFocusIntoView() {
  nextTick(() => {
    if (outlineFocusIndex.value < 0)
      return
    getOutlineItemElement(outlineFocusIndex.value)?.scrollIntoView({ block: `nearest` })
  })
}

function focus() {
  syncOutlineFocusIndex()
  nextTick(() => {
    containerRef.value?.focus()
    scrollOutlineFocusIntoView()
  })
}

function handleFocusIn(event: FocusEvent) {
  isFocused.value = true
  const target = event.target as HTMLElement | null
  const item = target?.closest<HTMLElement>(`[data-outline-index]`)
  if (item)
    outlineFocusIndex.value = Number(item.dataset.outlineIndex)
  else
    syncOutlineFocusIndex()
}

function handleFocusOut(event: FocusEvent) {
  const next = event.relatedTarget as Node | null
  if (!containerRef.value?.contains(next))
    isFocused.value = false
}

function handleKeydown(event: KeyboardEvent) {
  if (props.headings.length === 0)
    return

  const key = event.key
  if (key === `Escape`) {
    emit(`dismiss`)
    event.preventDefault()
    return
  }

  const target = event.target as HTMLElement | null
  const focusedItem = target?.closest<HTMLElement>(`[data-outline-index]`)

  if (key === `Enter`) {
    const index = focusedItem ? Number(focusedItem.dataset.outlineIndex) : outlineFocusIndex.value
    const item = props.headings[index]
    if (item)
      emit(`select`, item.line)
    event.preventDefault()
    return
  }

  if (key === `ArrowUp` || key === `ArrowDown` || key === `Home` || key === `End`) {
    outlineFocusIndex.value = moveOutlineFocusIndex(
      props.headings,
      outlineFocusIndex.value,
      key,
    )
    nextTick(() => {
      const item = getOutlineItemElement(outlineFocusIndex.value)
      if (!item)
        return
      if (focusedItem)
        item.focus({ preventScroll: true })
      item.scrollIntoView({ block: `nearest` })
    })
    event.preventDefault()
  }
}

watch(
  [() => props.activeHeadingLine, () => props.headings.length],
  syncOutlineFocusIndex,
)

defineExpose({ focus })
</script>

<template>
  <div
    ref="containerRef"
    tabindex="-1"
    class="overflow-y-auto overflow-x-hidden py-1 outline-none"
    @keydown.stop="handleKeydown"
    @focusin="handleFocusIn"
    @focusout="handleFocusOut"
  >
    <button
      v-for="(item, index) in headings"
      :key="item.line"
      type="button"
      :data-outline-index="index"
      :data-active="activeHeadingLine === item.line"
      :title="item.title"
      class="group flex w-full items-start px-2 py-1 text-left text-[13px] transition-colors hover:bg-accent"
      :class="[
        activeHeadingLine === item.line ? 'bg-accent/60' : '',
        isFocused && outlineFocusIndex === index ? 'bg-accent/40 ring-1 ring-primary/30' : '',
      ]"
      :style="{ paddingLeft: `${8 + (item.level - 1) * 16}px` }"
      @click="emit('select', item.line)"
    >
      <span
        class="mr-2 mt-[7px] inline-block size-1 shrink-0 rounded-full bg-current transition-opacity"
        :class="activeHeadingLine === item.line ? 'opacity-80' : item.level <= 2 ? 'opacity-40' : 'opacity-20'"
      />
      <span
        class="leading-relaxed"
        :class="[clampClass, getOutlineLevelClass(item.level)]"
      >
        {{ item.title }}
      </span>
    </button>
  </div>
</template>
