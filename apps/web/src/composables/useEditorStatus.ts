import type { ViewUpdate } from '@codemirror/view'
import type { MarkdownHeading } from '@/lib/markdown/headings'
import { StateEffect } from '@codemirror/state'
import { EditorView } from '@codemirror/view'
import {
  jumpToLine,
} from '@/lib/markdown/headingNavigation'
import { computeHeadingBreadcrumbs, extractMarkdownHeadings, rangeCanAffectHeadingStructure } from '@/lib/markdown/headings'
import { useEditorStore } from '@/stores/editor'
import { usePostStore } from '@/stores/post'

const cursorLine = ref(1)
const cursorCol = ref(1)
const selectionLength = ref(0)
const totalLines = ref(1)
const breadcrumbs = ref<MarkdownHeading[]>([])
const allHeadings = ref<MarkdownHeading[]>([])
const attachedViews = new WeakSet<EditorView>()
let started = false
const statusScope = effectScope(true)

function headingScanNeeded(update: ViewUpdate): boolean {
  if (update.startState.doc.lines !== update.state.doc.lines)
    return true

  let needed = false
  update.changes.iterChanges((fromA, toA, fromB, toB) => {
    if (needed)
      return
    needed = rangeCanAffectHeadingStructure(update.startState.doc, fromA, toA)
      || rangeCanAffectHeadingStructure(update.state.doc, fromB, toB)
  })
  return needed
}

function updateCursorInfo(view: EditorView, options: { rebuildHeadings?: boolean } = {}) {
  const state = view.state
  const main = state.selection.main
  const line = state.doc.lineAt(main.head)
  cursorLine.value = line.number
  cursorCol.value = main.head - line.from + 1
  totalLines.value = state.doc.lines
  selectionLength.value = Math.abs(main.to - main.from)

  if (options.rebuildHeadings)
    allHeadings.value = extractMarkdownHeadings(state.doc)

  breadcrumbs.value = computeHeadingBreadcrumbs(allHeadings.value, line.number)
}

/** Shared cursor, heading, and outline state for the status bar and sidebar. */
export function useEditorStatus() {
  const editorStore = useEditorStore()
  const postStore = usePostStore()
  const { editor } = storeToRefs(editorStore)
  const { currentPost } = storeToRefs(postStore)

  if (!started) {
    started = true

    // Detached scope so outline/status listeners survive sidebar view switches.
    statusScope.run(() => {
      watch(editor, (view) => {
        if (!view || attachedViews.has(view as EditorView))
          return

        attachedViews.add(view as EditorView)
        updateCursorInfo(view as EditorView, { rebuildHeadings: true })

        const extension = EditorView.updateListener.of((update) => {
          if (update.docChanged)
            updateCursorInfo(update.view, { rebuildHeadings: headingScanNeeded(update) })
          else if (update.selectionSet)
            updateCursorInfo(update.view)
        })

        view.dispatch({
          effects: StateEffect.appendConfig.of(extension),
        })
      }, { immediate: true })

      watch(currentPost, () => {
        nextTick(() => {
          if (editor.value)
            updateCursorInfo(editor.value as EditorView, { rebuildHeadings: true })
        })
      })
    })
  }

  const activeHeadingLine = computed(() => {
    if (breadcrumbs.value.length === 0)
      return -1
    return breadcrumbs.value[breadcrumbs.value.length - 1].line
  })

  function jumpToHeading(line: number) {
    const view = editor.value
    if (!view)
      return
    jumpToLine(view as EditorView, line)
    updateCursorInfo(view as EditorView)
    nextTick(() => editor.value?.focus())
  }

  function refreshCursor(options: { rebuildHeadings?: boolean } = {}) {
    if (editor.value)
      updateCursorInfo(editor.value as EditorView, options)
  }

  return {
    cursorLine,
    cursorCol,
    selectionLength,
    totalLines,
    breadcrumbs,
    allHeadings,
    activeHeadingLine,
    jumpToHeading,
    refreshCursor,
  }
}
