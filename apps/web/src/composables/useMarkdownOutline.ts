import type { ViewUpdate } from '@codemirror/view'
import type { MarkdownHeading } from '@/lib/markdown/headings'
import { Compartment } from '@codemirror/state'
import { EditorView } from '@codemirror/view'
import { createSharedComposable } from '@vueuse/core'
import { jumpToLine } from '@/lib/markdown/headingNavigation'
import { computeHeadingBreadcrumbs, extractMarkdownHeadings, rangeCanAffectHeadingStructure } from '@/lib/markdown/headings'
import { useEditorStore } from '@/stores/editor'
import { usePostStore } from '@/stores/post'

function headingScanNeeded(update: ViewUpdate): boolean {
  // A new or removed line shifts every heading below it.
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

function useMarkdownOutlineState() {
  const editorStore = useEditorStore()
  const postStore = usePostStore()
  const { editor } = storeToRefs(editorStore)
  const { currentPost } = storeToRefs(postStore)

  const cursorLine = ref(1)
  const cursorCol = ref(1)
  const selectionLength = ref(0)
  const totalLines = ref(1)
  const headings = ref<MarkdownHeading[]>([])
  const breadcrumbs = ref<MarkdownHeading[]>([])
  const listenerCompartment = new Compartment()
  const attachedView = shallowRef<EditorView | null>(null)

  function updateCursorInfo(view: EditorView, options: { rebuildHeadings?: boolean } = {}) {
    const state = view.state
    const main = state.selection.main
    const line = state.doc.lineAt(main.head)
    cursorLine.value = line.number
    cursorCol.value = main.head - line.from + 1
    totalLines.value = state.doc.lines
    selectionLength.value = Math.abs(main.to - main.from)

    if (options.rebuildHeadings) {
      headings.value = extractMarkdownHeadings(state.doc)
    }
    breadcrumbs.value = computeHeadingBreadcrumbs(headings.value, line.number)
  }

  function detachView(view: EditorView) {
    try {
      view.dispatch({ effects: listenerCompartment.reconfigure([]) })
    }
    catch {
      // The view may already be destroyed when the editor swaps documents.
    }
  }

  watch(editor, (value) => {
    const view = (value as EditorView | null) ?? null
    if (!view || attachedView.value === view)
      return

    if (attachedView.value)
      detachView(attachedView.value)

    attachedView.value = view
    updateCursorInfo(view, { rebuildHeadings: true })

    const extension = EditorView.updateListener.of((update) => {
      if (update.docChanged) {
        updateCursorInfo(update.view, { rebuildHeadings: headingScanNeeded(update) })
      }
      else if (update.selectionSet) {
        updateCursorInfo(update.view)
      }
    })

    view.dispatch({
      effects: listenerCompartment.reconfigure(extension),
    })
  }, { immediate: true })

  watch(currentPost, () => {
    nextTick(() => {
      if (editor.value)
        updateCursorInfo(editor.value as EditorView, { rebuildHeadings: true })
    })
  })

  onScopeDispose(() => {
    if (!attachedView.value)
      return
    detachView(attachedView.value)
    attachedView.value = null
  })

  const activeHeadingLine = computed(() => breadcrumbs.value[breadcrumbs.value.length - 1]?.line ?? -1)

  function jumpToHeading(line: number) {
    const view = editor.value as EditorView | null
    if (!view)
      return
    jumpToLine(view, line)
    updateCursorInfo(view)
    nextTick(() => editor.value?.focus())
  }

  return {
    cursorLine,
    cursorCol,
    selectionLength,
    totalLines,
    headings,
    breadcrumbs,
    activeHeadingLine,
    updateCursorInfo,
    jumpToHeading,
  }
}

export const useMarkdownOutline = createSharedComposable(useMarkdownOutlineState)
