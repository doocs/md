<script setup lang="ts">
import { CheckSquare, ChevronsDownUp, ChevronsUpDown, Download, Ellipsis, FileText, Plus, Regex, Replace, ReplaceAll, Search, Upload, X } from '@lucide/vue'
import { CONTENT_FONT_LANG } from '@/i18n/constants'
import { formatLocalDateTime } from '@/i18n/translate'
import { copyPlain } from '@/lib/browser/clipboard'
import { formatRelativeTime } from '@/lib/format/relative-time'
import { getSearchRegex, scanPosts } from '@/lib/search-posts'
import { downloadMD, exportPostsAsZip } from '@/services/export'
import { scopeThemeCss } from '@/services/export/share-styles'
import { useConfirmStore } from '@/stores/confirm'
import { useCustomComponentStore } from '@/stores/customComponent'
import { useEditorStore } from '@/stores/editor'
import { usePostStore } from '@/stores/post'
import { useThemeStore } from '@/stores/theme'
import { useUIStore } from '@/stores/ui'
import {
  getPostSliderDropdownContentProps,
  providePostSliderMenu,
  updatePostSliderMenuOpen,
} from './postSliderMenu'

const { t, locale } = useI18n()
const { scrollingId: searchTitleScrollingId, titleStyle: searchTitleStyle, start: startSearchTitleScroll, stop: stopSearchTitleScroll } = useOverflowTitleScroll()
const searchTimeTick = usePostListTimeTick()

function searchUpdatedLabel(datetime: Date) {
  void locale.value
  void searchTimeTick.value
  return formatRelativeTime(datetime)
}

function onSearchTitleEnter(id: string, event: MouseEvent) {
  const track = (event.currentTarget as HTMLElement).querySelector(`.post-title-track`)
  startSearchTitleScroll(id, track instanceof HTMLElement ? track : null)
}
const confirmStore = useConfirmStore()

// Overrides the auto-imported component so diff-match-patch stays out of this
// chunk and only loads when the diff tab is first shown.
const VersionDiffViewer = defineAsyncComponent(() => import('./VersionDiffViewer.vue'))

function formatHistoryDatetime(datetime: number | string) {
  void locale.value
  return formatLocalDateTime(datetime)
}
const uiStore = useUIStore()
const { isDark, isMobile, isOpenPostSlider } = storeToRefs(uiStore)
const { toggleShowImportMdDialog } = uiStore

const postSliderMenu = providePostSliderMenu()
const { openMenuKey } = postSliderMenu

const headerMenuOpen = computed(() => openMenuKey.value === `header`)
function onHeaderMenuOpenChange(open: boolean) {
  updatePostSliderMenuOpen(postSliderMenu, `header`, open)
}

const headerDropdownProps = computed(() => getPostSliderDropdownContentProps(isMobile.value, `w-56`))

const postStore = usePostStore()
const { posts, sortMode } = storeToRefs(postStore)

const editorStore = useEditorStore()
const { editor } = storeToRefs(editorStore)

const enableAnimation = ref(false)

watch(isOpenPostSlider, (open) => {
  if (!open)
    postSliderMenu.closeMenu()
  if (isMobile.value)
    enableAnimation.value = true
})

watch(isMobile, () => {
  enableAnimation.value = false
  postSliderMenu.closeMenu()
})

const parentId = ref<string | null>(null)
const isOpenAddDialog = ref(false)
const addPostInputVal = ref(``)
watch(isOpenAddDialog, (o) => {
  if (o)
    addPostInputVal.value = ``
})

function openAddPostDialog(id: string) {
  postSliderMenu.closeMenu()
  parentId.value = id
  isOpenAddDialog.value = true
}

function addPost() {
  if (!addPostInputVal.value.trim())
    return toast.error(t('post.titleRequired'))
  postStore.addPost(addPostInputVal.value.trim(), parentId.value)
  isOpenAddDialog.value = false
  toast.success(t('post.addSuccess'))
}

function openCreatePostDialog() {
  postSliderMenu.closeMenu()
  parentId.value = null
  isOpenAddDialog.value = true
}

const editId = ref<string | null>(null)
const isOpenEditDialog = ref(false)
const renamePostInputVal = ref(``)

function startRenamePost(id: string) {
  postSliderMenu.closeMenu()
  editId.value = id
  renamePostInputVal.value = postStore.getPostById(id)!.title
  isOpenEditDialog.value = true
}
function renamePost() {
  if (!renamePostInputVal.value.trim()) {
    return toast.error(t('post.titleRequired'))
  }

  if (renamePostInputVal.value === postStore.getPostById(editId.value!)?.title) {
    isOpenEditDialog.value = false
    return
  }

  postStore.renamePost(editId.value!, renamePostInputVal.value.trim())
  toast.success(t('post.renameSuccess'))
  isOpenEditDialog.value = false
}

const delId = ref<string | null>(null)
const isOpenDelPostConfirmDialog = ref(false)
const delRecursive = ref(false)

const delConfirmText = computed(() => {
  const title = postStore.getPostById(delId.value || ``)?.title ?? ``
  const short = title.length > 20 ? `${title.slice(0, 20)}…` : title
  return t('confirm.deleteItem', { name: short })
})

const hasSubPosts = computed(() => {
  if (!delId.value)
    return false
  return posts.value.some(p => p.parentId === delId.value)
})

function startDelPost(id: string) {
  postSliderMenu.closeMenu()
  delId.value = id
  delRecursive.value = false
  isOpenDelPostConfirmDialog.value = true
}
function delPost() {
  postStore.delPost(delId.value!, delRecursive.value)
  isOpenDelPostConfirmDialog.value = false
  toast.success(t('post.deleteSuccess'))
}

const themeStore = useThemeStore()
const customComponentStore = useCustomComponentStore()

const isOpenHistoryDialog = ref(false)
const currentPostId = ref<string | null>(null)
const currentHistoryIndex = ref(0)
const historyViewMode = ref<'content' | 'diff' | 'preview'>(`content`)
const compareTargetIndex = ref(`1`)

const HISTORY_PREVIEW_SCOPE = `#history-preview-output`
const styleTag = `style` as const

interface HistoryCoreModules {
  hljs: (typeof import('@md/core/renderer'))[`hljs`]
  initRenderer: (typeof import('@md/core/renderer'))[`initRenderer`]
  renderMarkdown: (typeof import('@md/core/utils'))[`renderMarkdown`]
  postProcessHtml: (typeof import('@md/core/utils'))[`postProcessHtml`]
}

// The history dialog pulls in the whole @md/core renderer stack + hljs. Load it
// on demand so opening the post slider doesn't pay that cost (notably the cold
// on-demand transform in vite dev).
const coreModules = shallowRef<HistoryCoreModules | null>(null)
const coreModulesFailed = ref(false)
let coreModulesPromise: Promise<HistoryCoreModules> | null = null

function ensureCoreModules(): Promise<HistoryCoreModules> {
  coreModulesPromise ??= Promise.all([import('@md/core/renderer'), import('@md/core/utils')])
    .then(([core, coreUtils]) => {
      const modules: HistoryCoreModules = {
        hljs: core.hljs,
        initRenderer: core.initRenderer,
        renderMarkdown: coreUtils.renderMarkdown,
        postProcessHtml: coreUtils.postProcessHtml,
      }
      coreModules.value = modules
      coreModulesFailed.value = false
      return modules
    })
    .catch((error) => {
      // Allow a later retry (e.g. transient network failure on the chunk).
      coreModulesPromise = null
      coreModulesFailed.value = true
      throw error
    })
  return coreModulesPromise
}

let historyRenderer: ReturnType<HistoryCoreModules[`initRenderer`]> | null = null

function openHistoryDialog(id: string) {
  postSliderMenu.closeMenu()
  currentPostId.value = id
  currentHistoryIndex.value = 0
  historyViewMode.value = `content`
  compareTargetIndex.value = `1`
  isOpenHistoryDialog.value = true
  void ensureCoreModules().catch((error) => {
    console.error(`[PostSlider] Failed to load history renderer modules:`, error)
  })
}

const currentHistoryList = computed(() => {
  return postStore.getPostById(currentPostId.value!)?.history ?? []
})

const highlightedMarkdown = computed(() => {
  const content = currentHistoryList.value[currentHistoryIndex.value]?.content ?? ''
  const core = coreModules.value
  // Rendered via v-html: escape raw markdown until the highlighter chunk
  // arrives, so source like `<tag>` can't be parsed as HTML.
  if (!core) {
    return content
      .replace(/&/g, `&amp;`)
      .replace(/</g, `&lt;`)
      .replace(/>/g, `&gt;`)
      .replace(/"/g, `&quot;`)
      .replace(/'/g, `&#39;`)
  }
  return core.hljs.highlight(content, { language: `markdown` }).value
})

/** Isolated renderer — must not call useRenderStore().render() (mutates live PreviewPanel). */
function renderHistoryContent(content: string): string {
  const core = coreModules.value
  if (!core)
    return ``
  if (!historyRenderer)
    historyRenderer = core.initRenderer({})

  historyRenderer.reset({
    citeStatus: themeStore.isCiteStatus,
    legend: themeStore.legend,
    countStatus: themeStore.isCountStatus,
    isMacCodeBlock: themeStore.isMacCodeBlock,
    isShowLineNumber: themeStore.isShowLineNumber,
    themeMode: isDark.value ? `dark` : `light`,
    components: customComponentStore.registry,
    diagramMessages: {
      mermaidLoading: t(`store.diagram.mermaidLoading`),
      mermaidError: t(`store.diagram.mermaidError`),
      plantumlLoading: t(`store.diagram.plantumlLoading`),
      plantumlError: t(`store.diagram.plantumlError`),
      infographicLoading: t(`store.diagram.infographicLoading`),
      infographicError: t(`store.diagram.infographicError`),
    },
    countMessages: {
      summary: t(`store.count.summary`, {
        words: `{words}`,
        minutes: `{minutes}`,
      }),
    },
    renderMessages: {
      footnoteTitle: t(`store.render.footnoteTitle`),
      sliderHint: t(`store.render.sliderHint`),
      unknownComponent: t(`store.render.unknownComponent`),
      katexLoading: t(`store.render.katexLoading`),
    },
  })

  const { html, readingTime } = core.renderMarkdown(content, historyRenderer)
  return core.postProcessHtml(html, readingTime, historyRenderer)
}

const previewHtml = computed(() => {
  if (historyViewMode.value !== `preview`)
    return ``
  const content = currentHistoryList.value[currentHistoryIndex.value]?.content ?? ``
  if (!content)
    return ``
  try {
    return renderHistoryContent(content)
  }
  catch {
    return `<p class="text-muted-foreground text-sm">${t('store.render.renderFailed')}</p>`
  }
})

const hasHistoryContent = computed(() => {
  return Boolean(currentHistoryList.value[currentHistoryIndex.value]?.content)
})

/** Distinguishes "no version content" from "renderer chunk still loading / failed". */
const previewFallbackText = computed(() => {
  if (!hasHistoryContent.value)
    return t(`common.noData`)
  if (coreModulesFailed.value)
    return t(`store.render.renderFailed`)
  return t(`common.loading`)
})

const historyPreviewCss = computed(() => {
  if (!isOpenHistoryDialog.value || historyViewMode.value !== `preview`)
    return ``
  const themeStyle = document.querySelector(`#md-theme`) as HTMLStyleElement | null
  if (!themeStyle?.textContent)
    return ``
  return scopeThemeCss(themeStyle.textContent, HISTORY_PREVIEW_SCOPE)
})

// Auto-adjust diff target when it conflicts with selected version
watch(currentHistoryIndex, (idx) => {
  if (Number(compareTargetIndex.value) === idx) {
    const len = currentHistoryList.value.length
    compareTargetIndex.value = String(idx + 1 < len ? idx + 1 : Math.max(0, idx - 1))
  }
})

async function copyHistoryContent() {
  const content = currentHistoryList.value[currentHistoryIndex.value]?.content ?? ``
  if (!content)
    return
  try {
    await copyPlain(content)
    toast.success(t('common.copiedToClipboard'))
  }
  catch {
    toast.error(t('common.copyFailed'))
  }
}

function recoverHistory() {
  const post = postStore.getPostById(currentPostId.value!)
  if (!post) {
    isOpenHistoryDialog.value = false
    return
  }

  const content = post.history[currentHistoryIndex.value].content
  post.content = content
  post.updateDatetime = new Date()
  const ed = toRaw(editor.value!)
  ed.dispatch({
    changes: { from: 0, to: ed.state.doc.length, insert: content },
  })
  toast.success(t('post.restoreSuccess'))
  isOpenHistoryDialog.value = false
}

function confirmRestoreHistory() {
  confirmStore.confirm({
    title: t('confirm.tip'),
    description: t('post.restoreArticleDescription'),
    confirmText: t('post.restore'),
    onConfirm: () => recoverHistory(),
  })
}

const isSearching = ref(false)
const searchQuery = ref(``)
const searchInputRef = ref<HTMLInputElement | null>(null)
const replaceQuery = ref(``)
const showReplace = ref(true)
const isRegex = ref(false)
const isCaseSensitive = ref(false)

function toggleSearch() {
  postSliderMenu.closeMenu()
  isSearching.value = !isSearching.value
  if (isSearching.value) {
    nextTick(() => searchInputRef.value?.focus())
  }
  else {
    searchQuery.value = ``
    replaceQuery.value = ``
    showReplace.value = false
  }
}

function closeSearch() {
  isSearching.value = false
  searchQuery.value = ``
  replaceQuery.value = ``
  showReplace.value = false
}

// Debounced so each keystroke does not synchronously scan every post body.
const debouncedSearchQuery = refDebounced(searchQuery, 250)

const searchScan = computed(() =>
  scanPosts(posts.value, debouncedSearchQuery.value, {
    isRegex: isRegex.value,
    isCaseSensitive: isCaseSensitive.value,
  }),
)

const searchResults = computed(() => searchScan.value.results)
const totalMatches = computed(() => searchScan.value.totalMatches)

function replaceInText(text: string, search: string, replace: string): string {
  const regex = getSearchRegex(search, { isRegex: isRegex.value, isCaseSensitive: isCaseSensitive.value })
  if (!regex)
    return text
  // Skip zero-width matches so empty-matching patterns (`a*`, `\b`) do not
  // insert the replacement at every position. The callback form also inserts
  // the replacement literally instead of interpreting `$` patterns.
  return text.replace(regex, m => (m.length > 0 ? replace : m))
}

function autoResizeReplace(e: Event) {
  const el = e.target as HTMLTextAreaElement
  el.style.height = `auto`
  const h = Math.min(150, el.scrollHeight)
  el.style.height = h <= 32 ? `32px` : `${h}px`
}

function replaceFirst() {
  const q = searchQuery.value.trim()
  if (!q)
    return
  const regex = getSearchRegex(q, { isRegex: isRegex.value, isCaseSensitive: isCaseSensitive.value })
  if (!regex)
    return
  for (const post of posts.value) {
    regex.lastIndex = 0
    if (regex.test(post.title)) {
      regex.lastIndex = 0
      postStore.renamePost(post.id, replaceInText(post.title, q, replaceQuery.value))
      toast.success(t('post.replacedOne'))
      return
    }
    regex.lastIndex = 0
    if (regex.test(post.content)) {
      regex.lastIndex = 0
      postStore.updatePostContent(post.id, replaceInText(post.content, q, replaceQuery.value))
      if (postStore.currentPostId === post.id && editor.value) {
        const ed = toRaw(editor.value)
        ed.dispatch({
          changes: { from: 0, to: ed.state.doc.length, insert: post.content },
        })
      }
      toast.success(t('post.replacedOne'))
      return
    }
  }
}

function replaceAll() {
  const q = searchQuery.value.trim()
  if (!q)
    return
  const regex = getSearchRegex(q, { isRegex: isRegex.value, isCaseSensitive: isCaseSensitive.value })
  if (!regex)
    return
  let count = 0
  posts.value.forEach((post) => {
    regex.lastIndex = 0
    const titleMatches = (post.title.match(regex) || []).filter(m => m.length > 0).length
    regex.lastIndex = 0
    const contentMatches = (post.content.match(regex) || []).filter(m => m.length > 0).length
    if (titleMatches > 0) {
      regex.lastIndex = 0
      postStore.renamePost(post.id, replaceInText(post.title, q, replaceQuery.value))
      count += titleMatches
    }
    if (contentMatches > 0) {
      regex.lastIndex = 0
      const newContent = replaceInText(post.content, q, replaceQuery.value)
      postStore.updatePostContent(post.id, newContent)
      if (postStore.currentPostId === post.id && editor.value) {
        const ed = toRaw(editor.value)
        ed.dispatch({
          changes: { from: 0, to: ed.state.doc.length, insert: newContent },
        })
      }
      count += contentMatches
    }
  })
  if (count > 0)
    toast.success(t('post.replacedCount', { count }))
}

const sortedPosts = computed(() => {
  return [...posts.value].sort((a, b) => {
    switch (sortMode.value) {
      case `A-Z`:
        return a.title.localeCompare(b.title)
      case `Z-A`:
        return b.title.localeCompare(a.title)
      case `update-new-old`:
        return +new Date(b.updateDatetime) - +new Date(a.updateDatetime)
      case `update-old-new`:
        return +new Date(a.updateDatetime) - +new Date(b.updateDatetime)
      case `create-new-old`:
        return +new Date(b.createDatetime) - +new Date(a.createDatetime)
      default:
        return +new Date(a.createDatetime) - +new Date(b.createDatetime)
    }
  })
})

// Group once so each tree level does O(1) lookup instead of filtering the whole list per node.
const postChildrenMap = computed(() => {
  const map = new Map<string | null, typeof posts.value>()
  for (const post of sortedPosts.value) {
    const key = post.parentId ?? null
    const children = map.get(key)
    if (children)
      children.push(post)
    else
      map.set(key, [post])
  }
  return map
})

const dragover = ref(false)
const dragSourceId = ref<string | null>(null)
const dropTargetId = ref<string | null>(null)

const isSelectMode = ref(false)
const selectedPostIds = ref<string[]>([])

const allSelected = computed(
  () => posts.value.length > 0 && selectedPostIds.value.length === posts.value.length,
)

const selectProps = computed(() => ({
  isSelectMode: isSelectMode.value,
  selectedIds: selectedPostIds.value,
  onToggleSelect: toggleSelectPost,
}))

function toggleSelectMode() {
  postSliderMenu.closeMenu()
  isSelectMode.value = !isSelectMode.value
  selectedPostIds.value = []
}

function toggleSelectPost(id: string) {
  const idx = selectedPostIds.value.indexOf(id)
  if (idx === -1)
    selectedPostIds.value.push(id)
  else
    selectedPostIds.value.splice(idx, 1)
}

function selectAll() {
  selectedPostIds.value = posts.value.map(p => p.id)
}

function clearSelection() {
  selectedPostIds.value = []
}

async function exportSelected() {
  if (!selectedPostIds.value.length)
    return
  const toExport = selectedPostIds.value.map((id) => {
    const p = postStore.getPostById(id)!
    return { title: p.title, content: p.content }
  })
  if (toExport.length === 1) {
    downloadMD(toExport[0].content, toExport[0].title)
  }
  else {
    await exportPostsAsZip(toExport)
  }
  isSelectMode.value = false
  selectedPostIds.value = []
}

function openImportDialog() {
  postSliderMenu.closeMenu()
  toggleShowImportMdDialog(true)
}

async function exportAll() {
  if (!posts.value.length)
    return
  postSliderMenu.closeMenu()
  const toExport = posts.value.map(p => ({ title: p.title, content: p.content }))
  if (toExport.length === 1) {
    downloadMD(toExport[0].content, toExport[0].title)
  }
  else {
    await exportPostsAsZip(toExport)
  }
  toast.success(t('post.exportedBatch', { count: toExport.length }))
}

function openBatchDelConfirm() {
  const n = selectedPostIds.value.length
  const description = n === 1
    ? t('confirm.deleteItem', { name: postStore.getPostById(selectedPostIds.value[0])?.title ?? '' })
    : t('post.deleteBatchConfirm', { count: n })

  confirmStore.confirm({
    title: t('confirm.tip'),
    description,
    confirmText: t('post.confirmDelete'),
    destructive: true,
    onConfirm: () => {
      const ids = [...selectedPostIds.value]
      ids.forEach(id => postStore.delPost(id))
      toast.success(t('post.deletedBatch', { count: ids.length }))
      isSelectMode.value = false
      selectedPostIds.value = []
    },
  })
}

function duplicateSelected() {
  if (!selectedPostIds.value.length)
    return
  selectedPostIds.value.forEach((id) => {
    const p = postStore.getPostById(id)!
    postStore.addPost(`${p.title} ${t('post.copySuffix')}`, p.parentId ?? null)
    const newPost = posts.value[posts.value.length - 1]
    postStore.updatePostContent(newPost.id, p.content)
  })
  toast.success(t('post.duplicatedBatch', { count: selectedPostIds.value.length }))
  isSelectMode.value = false
  selectedPostIds.value = []
}

const isOpenMergeDialog = ref(false)
const mergeTitle = ref(``)

function openMergeDialog() {
  if (selectedPostIds.value.length < 2)
    return
  const titles = selectedPostIds.value.map(id => postStore.getPostById(id)!.title)
  mergeTitle.value = titles.join(` + `)
  isOpenMergeDialog.value = true
}

function mergeSelected() {
  if (!mergeTitle.value.trim())
    return toast.error(t('post.mergeTitleRequired'))
  const parts = selectedPostIds.value.map((id) => {
    const p = postStore.getPostById(id)!
    return `## ${p.title}\n\n${p.content}`
  })
  const mergedContent = parts.join(`\n\n---\n\n`)
  postStore.addPost(mergeTitle.value.trim(), null)
  const newPost = posts.value[posts.value.length - 1]
  postStore.updatePostContent(newPost.id, mergedContent)
  toast.success(t('post.mergedAs', { title: mergeTitle.value.trim() }))
  isOpenMergeDialog.value = false
  isSelectMode.value = false
  selectedPostIds.value = []
}

function handleDrop(targetId: string | null) {
  const sourceId = dragSourceId.value
  if (!sourceId) {
    return
  }

  // Check if parent was dropped onto its own descendant
  const isParent = (id: string | null | undefined) => {
    if (!id) {
      return false
    }

    const post = postStore.getPostById(id)
    if (!post) {
      return false
    }

    if (post.parentId === sourceId) {
      return true
    }

    return isParent(post.parentId)
  }

  if (isParent(targetId)) {
    toast.error(t('post.dragToChildError'))
  }
  else if (sourceId !== targetId) {
    postStore.updatePostParentId(sourceId, targetId || null)
  }

  dragSourceId.value = null
}

function handleDragOver(e: DragEvent) {
  e.preventDefault()
}

function handleDragEnd() {
  dragSourceId.value = null
  dropTargetId.value = null
  dragover.value = false
}
</script>

<template>
  <Transition name="fade">
    <div
      v-if="isMobile && isOpenPostSlider"
      class="mobile-scrim"
      @click="isOpenPostSlider = false"
    />
  </Transition>

  <div
    class="h-full w-full overflow-hidden"
    :class="{
      'fixed top-0 left-0 z-[var(--z-mobile-drawer)] w-full bg-background border-r border-border shadow-xl': isMobile,
      'animate-slider': isMobile && enableAnimation,
      'bg-background transition-colors duration-200': !isMobile,
      'bg-primary/5 outline-2 outline-dashed outline-primary/30': !isMobile && dragover,
    }"
    :style="{
      transform: isMobile && isOpenPostSlider ? 'translateX(0)'
        : isMobile && !isOpenPostSlider ? 'translateX(-100%)'
          : undefined,
    }"
    @dragover.prevent="dragover = true"
    @dragleave.prevent="dragover = false"
    @dragend="handleDragEnd"
  >
    <nav
      class="h-full flex flex-col overflow-hidden"
      :aria-label="isMobile ? t('post.contentManage') : undefined"
      @dragover="handleDragOver"
      @drop.prevent="handleDrop(null)"
    >
      <div
        class="flex items-center shrink-0 bg-background flex-nowrap"
        :class="isMobile
          ? 'min-h-[calc(2.75rem+env(safe-area-inset-top,0px))] gap-0.5 border-b border-border px-3 pt-[max(0.625rem,env(safe-area-inset-top,0px))] pb-2.5'
          : 'h-10 border-b border-border px-3'"
      >
        <span class="inline-flex shrink-0 items-center gap-1.5 text-muted-foreground select-none">
          <FileText class="size-4" />
          <span
            v-if="posts.length"
            class="inline-flex items-center justify-center rounded-full bg-muted px-1.5 text-[10px] font-medium tabular-nums text-muted-foreground min-w-[18px] h-[18px]"
          >
            {{ posts.length }}
          </span>
        </span>
        <span class="flex-1 min-w-0" />

        <div class="flex shrink-0 items-center gap-0.5">
          <button
            type="button"
            class="inline-flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors duration-150"
            :class="[
              isMobile ? 'size-8' : 'size-7',
              { 'text-primary bg-primary/10': isSearching },
            ]"
            :aria-label="t('common.search')"
            :title="t('common.search')"
            @click="toggleSearch"
          >
            <Search class="size-4" />
          </button>

          <button
            type="button"
            class="inline-flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors duration-150"
            :class="[
              isMobile ? 'size-8' : 'size-7',
              { 'text-primary bg-primary/10': isSelectMode },
            ]"
            :title="isSelectMode ? t('post.exitSelect') : t('post.multiSelect')"
            :aria-label="isSelectMode ? t('post.exitSelect') : t('post.multiSelect')"
            @click="toggleSelectMode"
          >
            <CheckSquare class="size-4" />
          </button>

          <button
            v-if="isMobile"
            type="button"
            class="inline-flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors duration-150 size-8"
            :title="t('post.importMarkdownBatch')"
            :aria-label="t('post.importMarkdownBatch')"
            @click="openImportDialog"
          >
            <Upload class="size-4" />
          </button>

          <button
            type="button"
            class="inline-flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors duration-150"
            :class="isMobile ? 'size-8' : 'size-7'"
            :aria-label="t('post.addPost')"
            :title="t('post.addPost')"
            @click="openCreatePostDialog"
          >
            <Plus class="size-4" />
          </button>

          <DropdownMenu :open="headerMenuOpen" @update:open="onHeaderMenuOpenChange">
            <DropdownMenuTrigger as-child>
              <button
                type="button"
                class="inline-flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors duration-150"
                :class="isMobile ? 'size-8' : 'size-7'"
                :aria-label="t('common.more')"
                :title="t('common.more')"
              >
                <Ellipsis class="size-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              v-bind="headerDropdownProps"
            >
              <DropdownMenuLabel class="text-xs text-muted-foreground font-normal">
                {{ t('post.sortBy') }}
              </DropdownMenuLabel>
              <DropdownMenuRadioGroup v-model="sortMode">
                <DropdownMenuRadioItem value="A-Z">
                  {{ t('post.sortNameAZ') }}
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="Z-A">
                  {{ t('post.sortNameZA') }}
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="update-new-old">
                  {{ t('post.sortUpdateNewOld') }}
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="update-old-new">
                  {{ t('post.sortUpdateOldNew') }}
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="create-new-old">
                  {{ t('post.sortCreateNewOld') }}
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="create-old-new">
                  {{ t('post.sortCreateOldNew') }}
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem @click="openImportDialog">
                <Upload class="mr-2 size-4" />
                {{ t('post.batchImport') }}
              </DropdownMenuItem>
              <DropdownMenuItem :disabled="!posts.length" @click="exportAll">
                <Download class="mr-2 size-4" />
                {{ t('post.exportAll') }}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem @click="postStore.collapseAllPosts">
                <ChevronsDownUp class="mr-2 size-4" />
                {{ t('post.collapseAll') }}
              </DropdownMenuItem>
              <DropdownMenuItem @click="postStore.expandAllPosts">
                <ChevronsUpDown class="mr-2 size-4" />
                {{ t('post.expandAll') }}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <button
            v-if="isMobile"
            class="inline-flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors duration-150 ml-0.5 size-8"
            @click="isOpenPostSlider = false"
          >
            <X class="size-4" />
          </button>
        </div>
      </div>

      <div v-if="isSearching" class="px-2 pb-1.5 shrink-0 space-y-1">
        <div class="relative">
          <input
            ref="searchInputRef"
            v-model="searchQuery"
            class="h-8 w-full rounded-md border border-input bg-background px-2.5 pr-20 text-xs placeholder:text-muted-foreground focus-visible:border-foreground/25 focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-foreground/15"
            :placeholder="t('common.search')"
            @keydown.escape="closeSearch"
          >
          <div class="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-0.5">
            <button
              type="button"
              class="inline-flex items-center justify-center size-5 rounded text-muted-foreground/50 hover:text-foreground transition-colors"
              :class="{ 'text-primary bg-primary/10': isRegex }"
              :title="t('post.regex')"
              :aria-label="t('post.regex')"
              @click="isRegex = !isRegex"
            >
              <Regex class="size-3" />
            </button>
            <button
              type="button"
              class="inline-flex items-center justify-center size-5 rounded text-muted-foreground/50 hover:text-foreground transition-colors"
              :class="{ 'text-primary bg-primary/10': isCaseSensitive }"
              :title="t('post.caseSensitive')"
              :aria-label="t('post.caseSensitive')"
              @click="isCaseSensitive = !isCaseSensitive"
            >
              <span class="text-[10px] font-bold">Aa</span>
            </button>
            <button
              v-if="searchQuery"
              type="button"
              class="inline-flex items-center justify-center size-5 rounded text-muted-foreground/50 hover:text-foreground transition-colors"
              :aria-label="t('common.clear')"
              :title="t('common.clear')"
              @click="searchQuery = ''"
            >
              <X class="size-3" />
            </button>
          </div>
        </div>

        <div class="relative">
          <textarea
            v-model="replaceQuery"
            class="w-full resize-none overflow-hidden rounded-md border border-input bg-background px-2.5 py-[10px] pr-16 text-xs leading-none placeholder:text-muted-foreground focus-visible:border-foreground/25 focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-foreground/15 max-h-[150px]"
            style="height: 32px; min-height: 32px"
            :placeholder="t('post.replaceWith')"
            @input="autoResizeReplace($event)"
          />
          <div class="absolute right-1.5 top-1.5 flex items-center gap-0.5">
            <button
              type="button"
              class="inline-flex items-center justify-center size-5 rounded text-muted-foreground/50 hover:text-foreground transition-colors disabled:opacity-35"
              :title="t('post.replaceOne')"
              :aria-label="t('post.replaceOne')"
              :disabled="!searchQuery || totalMatches === 0"
              @click="replaceFirst"
            >
              <Replace class="size-3" />
            </button>
            <button
              type="button"
              class="inline-flex items-center justify-center size-5 rounded text-muted-foreground/50 hover:text-foreground transition-colors disabled:opacity-35"
              :title="t('post.replaceAll')"
              :aria-label="t('post.replaceAll')"
              :disabled="!searchQuery || totalMatches === 0"
              @click="replaceAll"
            >
              <ReplaceAll class="size-3" />
            </button>
          </div>
        </div>
      </div>

      <div v-if="isSearching && searchQuery.trim()" class="flex-1 overflow-y-auto px-1.5 py-0.5 thin-scrollbar">
        <div v-if="totalMatches > 0" class="px-2 py-1 text-xs text-muted-foreground/60">
          {{ t('post.matchStats', { matches: totalMatches, posts: searchResults.length }) }}
        </div>
        <template v-if="searchResults.length">
          <button
            v-for="result in searchResults"
            :key="result.id"
            type="button"
            class="search-result-item group relative flex w-full cursor-pointer flex-col gap-0.5 rounded-lg px-2 py-[7px] text-left text-[13px] leading-snug transition-all duration-150 ease-out"
            :class="{
              'bg-accent text-accent-foreground font-medium': postStore.currentPostId === result.id,
              'text-foreground/70 hover:text-foreground hover:bg-accent/50': postStore.currentPostId !== result.id,
            }"
            @click="postStore.currentPostId = result.id; closeSearch()"
            @mouseenter="onSearchTitleEnter(result.id, $event)"
            @mouseleave="stopSearchTitleScroll"
          >
            <span class="flex min-w-0 items-center gap-2">
              <span class="post-title-track min-w-0 flex-1 overflow-hidden">
                <span
                  class="select-none"
                  :class="searchTitleScrollingId === result.id ? 'inline-block whitespace-nowrap' : 'block truncate'"
                  :style="searchTitleStyle(result.id)"
                >
                  <template v-for="(part, i) in result.titleParts" :key="i">
                    <mark v-if="part.highlight" class="bg-primary/20 text-inherit rounded-sm px-px">{{ part.text }}</mark>
                    <span v-else>{{ part.text }}</span>
                  </template>
                </span>
              </span>
              <span
                class="shrink-0 text-[10px] tabular-nums text-muted-foreground/55"
                :title="formatLocalDateTime(result.updateDatetime)"
              >{{ searchUpdatedLabel(result.updateDatetime) }}</span>
            </span>
            <span
              v-if="result.snippetParts.length"
              class="text-[11px] text-muted-foreground/60 truncate"
            >
              <template v-for="(part, i) in result.snippetParts" :key="i">
                <mark v-if="part.highlight" class="bg-primary/20 text-inherit rounded-sm px-px">{{ part.text }}</mark>
                <span v-else>{{ part.text }}</span>
              </template>
            </span>
          </button>
        </template>
        <div v-else class="flex flex-col items-center justify-center gap-2 py-12 px-6">
          <Search class="size-5 text-muted-foreground/30" />
          <p class="text-xs text-muted-foreground/50">
            {{ t('post.noMatch') }}
          </p>
        </div>
      </div>

      <div v-else class="flex-1 overflow-y-auto px-1.5 py-0.5 thin-scrollbar">
        <PostItem
          v-if="sortedPosts.length"
          :parent-id="null"
          :children-map="postChildrenMap"
          :actions="{
            startRenamePost,
            openHistoryDialog,
            startDelPost,
            openAddPostDialog,
          }"
          :drag="{
            dragSourceId,
            dropTargetId,
            setDragSourceId: (id: string | null) => (dragSourceId = id),
            setDropTargetId: (id: string | null) => (dropTargetId = id),
            handleDrop,
            handleDragEnd,
          }"
          :select="selectProps"
        />

        <div v-else class="flex flex-col items-center justify-center gap-4 py-20 px-6">
          <div class="flex items-center justify-center size-12 rounded-xl bg-muted/50">
            <FileText class="size-6 text-muted-foreground/40" />
          </div>
          <div class="text-center space-y-1">
            <p class="text-sm font-medium text-muted-foreground/60">
              {{ t('post.emptyTitle') }}
            </p>
            <p class="text-xs text-muted-foreground/40">
              {{ t('post.emptyHint') }}
            </p>
          </div>
        </div>
      </div>

      <Transition name="slide-up">
        <div
          v-if="isSelectMode"
          class="shrink-0 border-t border-border bg-background px-3 pt-2 space-y-2"
          :class="isMobile
            ? 'pb-[max(0.75rem,env(safe-area-inset-bottom,0px))]'
            : 'pb-3'"
        >
          <div class="flex items-center justify-between text-xs">
            <span class="text-muted-foreground">
              {{ t('post.selectedCount') }}
              <strong class="text-foreground font-semibold">{{ selectedPostIds.length }}</strong>
              {{ t('post.postUnit') }}
            </span>
            <div class="flex items-center gap-2 text-muted-foreground">
              <button
                class="hover:text-foreground transition-colors"
                @click="allSelected ? clearSelection() : selectAll()"
              >
                {{ allSelected ? t('common.deselectAll') : t('common.selectAll') }}
              </button>
              <span class="opacity-30">·</span>
              <button class="hover:text-foreground transition-colors" @click="toggleSelectMode">
                {{ t('common.done') }}
              </button>
            </div>
          </div>
          <div class="flex">
            <button
              type="button"
              class="flex flex-1 items-center justify-center rounded-md py-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:pointer-events-none disabled:opacity-35"
              :title="t('common.export')"
              :aria-label="t('common.export')"
              :disabled="!selectedPostIds.length"
              @click="exportSelected"
            >
              <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
              </svg>
            </button>
            <button
              type="button"
              class="flex flex-1 items-center justify-center rounded-md py-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:pointer-events-none disabled:opacity-35"
              :title="t('common.copy')"
              :aria-label="t('common.copy')"
              :disabled="!selectedPostIds.length"
              @click="duplicateSelected"
            >
              <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
            </button>
            <button
              type="button"
              class="flex flex-1 items-center justify-center rounded-md py-2 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:pointer-events-none disabled:opacity-35"
              :title="selectedPostIds.length < 2 ? t('post.mergeMinTwo') : t('common.merge')"
              :aria-label="selectedPostIds.length < 2 ? t('post.mergeMinTwo') : t('common.merge')"
              :disabled="selectedPostIds.length < 2"
              @click="openMergeDialog"
            >
              <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M8 6H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h3" /><path d="M16 6h3a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-3" /><line x1="12" y1="2" x2="12" y2="22" />
              </svg>
            </button>
            <div class="mx-1 self-center h-5 w-px bg-border/60 shrink-0" />
            <button
              type="button"
              class="flex flex-1 items-center justify-center rounded-md py-2 text-destructive/60 transition-colors hover:bg-destructive/8 hover:text-destructive disabled:pointer-events-none disabled:opacity-35"
              :title="selectedPostIds.length >= posts.length ? t('post.keepOnePost') : t('common.delete')"
              :aria-label="selectedPostIds.length >= posts.length ? t('post.keepOnePost') : t('common.delete')"
              :disabled="!selectedPostIds.length || selectedPostIds.length >= posts.length"
              @click="openBatchDelConfirm()"
            >
              <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /><path d="M10 11v6" /><path d="M14 11v6" /><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
              </svg>
            </button>
          </div>
        </div>
      </Transition>
    </nav>
  </div>

  <Dialog v-model:open="isOpenAddDialog">
    <DialogContent class="sm:max-w-[425px]">
      <DialogHeader>
        <DialogTitle>{{ t('post.addTitle') }}</DialogTitle>
        <DialogDescription>{{ t('post.addDescription') }}</DialogDescription>
      </DialogHeader>
      <Input v-model="addPostInputVal" :placeholder="t('post.titlePlaceholder')" @keyup.enter="addPost" />
      <DialogFooter>
        <Button variant="outline" @click="isOpenAddDialog = false">
          {{ t('common.cancel') }}
        </Button>
        <Button @click="addPost">
          {{ t('common.create') }}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>

  <Dialog v-model:open="isOpenEditDialog">
    <DialogContent class="sm:max-w-[425px]">
      <DialogHeader>
        <DialogTitle>{{ t('post.editTitle') }}</DialogTitle>
        <DialogDescription>{{ t('post.editDescription') }}</DialogDescription>
      </DialogHeader>
      <Input v-model="renamePostInputVal" :placeholder="t('post.titlePlaceholder')" @keyup.enter="renamePost" />
      <DialogFooter>
        <Button variant="outline" @click="isOpenEditDialog = false">
          {{ t('common.cancel') }}
        </Button>
        <Button @click="renamePost">
          {{ t('common.save') }}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>

  <AlertDialog v-model:open="isOpenDelPostConfirmDialog">
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>{{ t('confirm.tip') }}</AlertDialogTitle>
        <AlertDialogDescription>{{ delConfirmText }}</AlertDialogDescription>
      </AlertDialogHeader>
      <div v-if="hasSubPosts" class="flex items-center gap-2 mt-2">
        <Checkbox id="del-recursive" v-model="delRecursive" />
        <label
          for="del-recursive"
          class="text-sm text-foreground select-none cursor-pointer"
        >
          {{ t('post.deleteRecursive') }}
        </label>
      </div>
      <AlertDialogFooter>
        <AlertDialogCancel>{{ t('common.cancel') }}</AlertDialogCancel>
        <AlertDialogAction
          class="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          @click="delPost"
        >
          {{ t('post.confirmDelete') }}
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>

  <Dialog v-model:open="isOpenMergeDialog">
    <DialogContent class="sm:max-w-[425px]">
      <DialogHeader>
        <DialogTitle>{{ t('post.mergeTitle') }}</DialogTitle>
        <DialogDescription>{{ t('post.mergeDescription', { count: selectedPostIds.length }) }}</DialogDescription>
      </DialogHeader>
      <Input v-model="mergeTitle" :placeholder="t('post.mergePlaceholder')" @keyup.enter="mergeSelected" />
      <DialogFooter>
        <Button variant="outline" @click="isOpenMergeDialog = false">
          {{ t('common.cancel') }}
        </Button>
        <Button @click="mergeSelected">
          {{ t('common.merge') }}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>

  <Dialog v-model:open="isOpenHistoryDialog">
    <DialogContent class="sm:max-w-4xl">
      <DialogHeader>
        <DialogTitle>{{ t('post.historyTitle') }}</DialogTitle>
        <DialogDescription>{{ t('post.historyDescription') }}</DialogDescription>
      </DialogHeader>

      <div class="h-[50vh] flex gap-3 w-full min-w-0">
        <ul class="w-[104px] sm:w-[160px] shrink-0 space-y-0.5 overflow-y-auto thin-scrollbar">
          <li v-for="(item, idx) in currentHistoryList" :key="idx">
            <button
              type="button"
              class="relative flex w-full cursor-pointer items-center rounded-lg px-3 py-2.5 text-left transition-colors duration-150"
              :class="{
                'bg-accent text-accent-foreground': currentHistoryIndex === idx,
                'text-foreground/70 hover:text-foreground hover:bg-accent/50': currentHistoryIndex !== idx,
              }"
              @click="currentHistoryIndex = idx"
            >
              <span
                v-if="currentHistoryIndex === idx"
                class="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-4 rounded-r-full bg-primary"
              />
              <span class="text-xs leading-snug">{{ formatHistoryDatetime(item.datetime) }}</span>
            </button>
          </li>
        </ul>

        <Separator orientation="vertical" />

        <div class="flex-1 flex flex-col overflow-hidden min-w-0">
          <Tabs v-model="historyViewMode" class="flex flex-col h-full min-w-0 min-h-0">
            <TabsList class="shrink-0 w-fit">
              <TabsTrigger value="content">
                {{ t('post.originalContent') }}
              </TabsTrigger>
              <TabsTrigger value="preview">
                {{ t('common.preview') }}
              </TabsTrigger>
              <TabsTrigger value="diff">
                {{ t('post.versionDiff') }}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="content" class="flex-1 min-w-0 min-h-0 overflow-y-auto mt-2">
              <div class="rounded-lg h-full overflow-y-auto">
                <pre class="whitespace-pre-wrap text-sm leading-relaxed break-all font-[inherit] h-full"><code class="hljs h-full" v-html="highlightedMarkdown" /></pre>
              </div>
            </TabsContent>

            <TabsContent value="preview" class="flex-1 min-w-0 min-h-0 overflow-hidden mt-2">
              <div
                v-if="previewHtml"
                class="history-preview-wrapper h-full overflow-y-auto overflow-x-hidden rounded-lg border bg-background"
              >
                <div class="preview mx-auto">
                  <component :is="styleTag" v-if="historyPreviewCss">
                    {{ historyPreviewCss }}
                  </component>
                  <section
                    id="history-preview-output"
                    class="w-full"
                    :lang="CONTENT_FONT_LANG"
                    v-html="previewHtml"
                  />
                </div>
              </div>
              <div v-else class="flex items-center justify-center h-full rounded-lg border bg-background text-muted-foreground text-sm">
                {{ previewFallbackText }}
              </div>
            </TabsContent>

            <TabsContent value="diff" class="flex-1 min-w-0 min-h-0 overflow-hidden mt-2 pt-1">
              <div class="flex items-center gap-2 mb-2 text-xs text-muted-foreground shrink-0">
                <span>{{ t('post.compareLabel') }}</span>
                <Select v-model="compareTargetIndex">
                  <SelectTrigger class="h-7 w-auto text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem
                      v-for="(item, idx) in currentHistoryList"
                      :key="idx"
                      :value="String(idx)"
                      :disabled="idx === currentHistoryIndex"
                    >
                      {{ formatHistoryDatetime(item.datetime) }}
                    </SelectItem>
                  </SelectContent>
                </Select>
                <span>→</span>
                <span class="font-medium text-foreground">{{ currentHistoryList[currentHistoryIndex] ? formatHistoryDatetime(currentHistoryList[currentHistoryIndex].datetime) : '' }}</span>
              </div>

              <div class="flex-1 overflow-hidden rounded-lg border h-[calc(100%-2.5rem)]">
                <VersionDiffViewer
                  :old-text="currentHistoryList[Number(compareTargetIndex)]?.content ?? ''"
                  :new-text="currentHistoryList[currentHistoryIndex]?.content ?? ''"
                />
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      <DialogFooter>
        <Button variant="outline" @click="copyHistoryContent">
          {{ t('common.copy') }}
        </Button>
        <Button @click="confirmRestoreHistory">
          {{ t('post.restore') }}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>

<style scoped>
.animate-slider {
  transition: transform 300ms cubic-bezier(0.16, 1, 0.3, 1);
}

.thin-scrollbar {
  scrollbar-width: thin;
  scrollbar-color: transparent transparent;
}
.thin-scrollbar:hover {
  scrollbar-color: hsl(var(--border)) transparent;
}

/* Skip rendering off-screen search hits in long result lists. */
.search-result-item {
  content-visibility: auto;
  contain-intrinsic-size: auto 48px;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 200ms ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.slide-up-enter-active,
.slide-up-leave-active {
  transition: transform 200ms ease, opacity 200ms ease;
}

.slide-up-enter-from,
.slide-up-leave-to {
  transform: translateY(100%);
  opacity: 0;
}
</style>

<style>
/* History preview container — mirrors .preview class from app.less (scoped in PreviewPanel) */
.history-preview-wrapper .preview {
  position: relative;
  min-height: 100%;
  max-width: 100%;
  margin: 0 auto;
  padding: 20px;
  font-size: 14px;
  box-sizing: border-box;
  word-wrap: break-word;
  overflow-wrap: break-word;
}

/* Defensive clamps: rendered diagrams/SVGs carry fixed pixel widths, and wide
   tables must scroll inside their own box instead of stretching the dialog. */
.history-preview-wrapper .preview svg {
  max-width: 100%;
}

.history-preview-wrapper .preview table {
  display: block;
  max-width: 100%;
  overflow-x: auto;
}
</style>
