import type { PdfExportOptions } from '@/services/export'
import { DEFAULT_PDF_EXPORT_OPTIONS, normalizePdfExportOptions } from '@/services/export'
import { store } from '@/storage'
import { addPrefix } from '@/storage/prefix'

export type InspectorTab = 'style' | 'css' | 'emoji'
export type SidebarTab = 'posts' | 'folder' | 'outline' | 'search'

export const SIDEBAR_DEFAULT_WIDTH = 232
export const SIDEBAR_MIN_WIDTH = 200
export const SIDEBAR_MAX_WIDTH = 420
export const INSPECTOR_DEFAULT_WIDTH = 280
export const INSPECTOR_MIN_WIDTH = 240
export const INSPECTOR_MAX_WIDTH = 480
export const WORKBENCH_MIN_MAIN_WIDTH = 480

/** Global UI state: dark mode, sidebars, dialogs, view mode, etc. */
export const useUIStore = defineStore(`ui`, () => {
  const isDark = useDark()
  const toggleDark = useToggle(isDark)

  const showAIToolbox = store.reactive(`showAIToolbox`, true)
  const toggleAIToolbox = useToggle(showAIToolbox)

  const hasShownAIToolboxHint = store.reactive(`hasShownAIToolboxHint`, false)

  const isOpenRightSlider = store.reactive(addPrefix(`is_open_right_slider`), false)
  const isShowCssEditor = store.reactive(`isShowCssEditor`, false)
  const isOpenEmojiManager = store.reactive(addPrefix(`is_open_emoji_manager`), false)
  const activeInspectorTab = store.reactive<InspectorTab>(addPrefix(`active_inspector_tab`), `style`)

  const isOpenPostSlider = store.reactive(addPrefix(`is_open_post_slider`), false)
  const isOpenFolderPanel = store.reactive(addPrefix(`is_open_folder_panel`), false)
  const isOpenSidebar = store.reactive(addPrefix(`is_open_sidebar`), false)
  const activeSidebarTab = store.reactive<SidebarTab>(addPrefix(`active_sidebar_tab`), `posts`)
  const sidebarWidth = store.reactive(addPrefix(`sidebar_width`), SIDEBAR_DEFAULT_WIDTH)
  const inspectorWidth = store.reactive(addPrefix(`inspector_width`), INSPECTOR_DEFAULT_WIDTH)

  const isMobile = store.reactive(`isMobile`, false)

  let inspectorSyncing = false

  function applyInspectorTab(tab: InspectorTab | null) {
    inspectorSyncing = true
    try {
      if (tab)
        activeInspectorTab.value = tab
      isOpenRightSlider.value = tab === `style`
      isShowCssEditor.value = tab === `css`
      isOpenEmojiManager.value = tab === `emoji`
    }
    finally {
      inspectorSyncing = false
    }
  }

  // Legacy flags stay in sync so existing entry points (menus, dialogs, mobile drawers)
  // open the matching inspector tab without extra wiring.
  if (isShowCssEditor.value)
    applyInspectorTab(`css`)
  else if (isOpenEmojiManager.value)
    applyInspectorTab(`emoji`)
  else if (isOpenRightSlider.value)
    applyInspectorTab(`style`)

  watch(isOpenRightSlider, (open) => {
    if (inspectorSyncing || !open)
      return
    applyInspectorTab(`style`)
  }, { flush: `sync` })

  watch(isShowCssEditor, (open) => {
    if (inspectorSyncing || !open)
      return
    applyInspectorTab(`css`)
  }, { flush: `sync` })

  watch(isOpenEmojiManager, (open) => {
    if (inspectorSyncing || !open)
      return
    applyInspectorTab(`emoji`)
  }, { flush: `sync` })

  const isOpenInspector = computed(() =>
    isOpenRightSlider.value || isShowCssEditor.value || isOpenEmojiManager.value,
  )

  function openInspectorTab(tab: InspectorTab) {
    applyInspectorTab(tab)
  }

  function closeInspector() {
    applyInspectorTab(null)
  }

  function toggleInspector(tab?: InspectorTab) {
    if (tab) {
      if (isOpenInspector.value && activeInspectorTab.value === tab)
        closeInspector()
      else
        openInspectorTab(tab)
      return
    }
    if (isOpenInspector.value)
      closeInspector()
    else
      openInspectorTab(activeInspectorTab.value)
  }

  function toggleShowCssEditor() {
    toggleInspector(`css`)
  }

  function toggleShowEmojiManager() {
    toggleInspector(`emoji`)
  }

  let sidebarSyncing = false

  function applySidebarState(open: boolean, tab: SidebarTab) {
    sidebarSyncing = true
    try {
      isOpenSidebar.value = open
      activeSidebarTab.value = tab
      isOpenPostSlider.value = open && (tab === `posts` || tab === `search`)
      isOpenFolderPanel.value = open && tab === `folder`
    }
    finally {
      sidebarSyncing = false
    }
  }

  if (isOpenPostSlider.value) {
    applySidebarState(true, activeSidebarTab.value === `search` ? `search` : `posts`)
  }
  else if (isOpenFolderPanel.value) {
    applySidebarState(true, `folder`)
  }
  else if (isOpenSidebar.value && activeSidebarTab.value !== `outline`) {
    applySidebarState(false, activeSidebarTab.value)
  }

  watch([isOpenPostSlider, isOpenFolderPanel], ([postOpen, folderOpen]) => {
    if (sidebarSyncing)
      return
    if (postOpen) {
      applySidebarState(true, activeSidebarTab.value === `search` ? `search` : `posts`)
    }
    else if (folderOpen) {
      applySidebarState(true, `folder`)
    }
    else if (isOpenSidebar.value && [`posts`, `search`, `folder`].includes(activeSidebarTab.value)) {
      applySidebarState(false, activeSidebarTab.value)
    }
  }, { flush: `sync` })

  function openSidebarTab(tab: SidebarTab) {
    applySidebarState(true, tab)
  }

  function closeSidebar() {
    applySidebarState(false, activeSidebarTab.value)
  }

  function toggleSidebar(tab?: SidebarTab) {
    if (tab) {
      if (isOpenSidebar.value && activeSidebarTab.value === tab)
        closeSidebar()
      else
        openSidebarTab(tab)
      return
    }
    if (isOpenSidebar.value)
      closeSidebar()
    else
      openSidebarTab(activeSidebarTab.value)
  }

  // viewMode: edit | split | preview
  const viewMode = store.reactive<'edit' | 'split' | 'preview'>(`viewMode`, `split`)

  function setViewMode(mode: 'edit' | 'split' | 'preview') {
    viewMode.value = mode
  }

  // previewDevice: desktop | mobile (simulated)
  const previewDevice = store.reactive<'desktop' | 'mobile'>(`previewDevice`, `mobile`)

  function setPreviewDevice(device: 'desktop' | 'mobile') {
    previewDevice.value = device
  }

  function togglePreviewDevice() {
    previewDevice.value = previewDevice.value === `desktop` ? `mobile` : `desktop`
  }

  const enableImageReupload = store.reactive(addPrefix(`enableImageReupload`), false)
  const toggleImageReupload = useToggle(enableImageReupload)

  const enableScrollSync = store.reactive(addPrefix(`enableScrollSync`), true)
  const toggleScrollSync = useToggle(enableScrollSync)

  const copyMode = store.reactive(addPrefix(`copyMode`), `txt`)
  const copyRequest = ref(0)
  const copyRequestMode = ref(`txt`)

  function requestCopy(mode: string) {
    copyRequestMode.value = mode
    copyRequest.value += 1
  }

  const isShowTableEditDialog = ref(false)

  function openTableEditDialog() {
    isShowTableEditDialog.value = true
  }

  function closeTableEditDialog() {
    isShowTableEditDialog.value = false
  }

  const isShowUploadImgDialog = ref(false)
  const toggleShowUploadImgDialog = useToggle(isShowUploadImgDialog)

  const isShowFormulaEditorDialog = ref(false)
  const formulaEditorValue = ref(``)
  const formulaEditorDisplayMode = ref(true)
  const formulaEditorSourceRaw = ref<string | null>(null)

  function openFormulaEditor(options: {
    value?: string
    displayMode?: boolean
    sourceRaw?: string | null
  } = {}) {
    formulaEditorValue.value = options.value ?? ``
    formulaEditorDisplayMode.value = options.displayMode ?? true
    formulaEditorSourceRaw.value = options.sourceRaw ?? null
    isShowFormulaEditorDialog.value = true
  }

  function closeFormulaEditor() {
    isShowFormulaEditorDialog.value = false
    formulaEditorValue.value = ``
    formulaEditorDisplayMode.value = true
    formulaEditorSourceRaw.value = null
  }

  const isShowImportMdDialog = ref(false)
  const toggleShowImportMdDialog = useToggle(isShowImportMdDialog)
  /** URL from ?open= query; import dialog auto-imports when opened with this set. */
  const importMdOpenUrl = ref<string | null>(null)

  const isShowLocalImageUpload = ref(false)
  const toggleShowLocalImageUpload = useToggle(isShowLocalImageUpload)
  /** Pending local image upload batch data. */
  const localImageUploadData = ref<{
    markdownContent: string
    detectedPaths: string[]
    processed?: boolean
    skipUpload?: boolean
    successCount?: number
    failCount?: number
  } | null>(null)

  const isShowTemplateDialog = ref(false)
  const toggleShowTemplateDialog = useToggle(isShowTemplateDialog)

  const isShowComponentDialog = ref(false)
  const toggleShowComponentDialog = useToggle(isShowComponentDialog)

  const isShowMarketplaceDialog = ref(false)
  const marketplaceDialogTab = ref<`theme` | `component`>(`theme`)
  const marketplaceDialogView = ref<`discover` | `installed` | `mine` | `admin` | `publish`>(`discover`)

  function openMarketplaceDialog(options?: {
    tab?: `theme` | `component`
    view?: `discover` | `installed` | `mine` | `admin` | `publish`
  }) {
    // Component marketplace UI is temporarily disabled; always open themes.
    void options?.tab
    marketplaceDialogTab.value = `theme`
    marketplaceDialogView.value = options?.view ?? `discover`
    isShowMarketplaceDialog.value = true
  }

  const isShowSyncDialog = ref(false)
  const toggleShowSyncDialog = useToggle(isShowSyncDialog)

  const isShowAccountDialog = ref(false)
  const toggleShowAccountDialog = useToggle(isShowAccountDialog)

  const isShowShareDialog = ref(false)
  const shareDialogInitialTab = ref<`create` | `manage`>(`create`)

  function openShareDialog(options?: { tab?: `create` | `manage` }) {
    shareDialogInitialTab.value = options?.tab ?? `create`
    isShowShareDialog.value = true
  }

  const isShowPdfExportDialog = ref(false)

  const pdfExportOptions = store.reactive<PdfExportOptions>(
    `pdfExportOptions`,
    { ...DEFAULT_PDF_EXPORT_OPTIONS },
  )

  function openPdfExportDialog() {
    // Drop legacy fields (e.g. paperSize) and backfill newly added keys.
    pdfExportOptions.value = normalizePdfExportOptions(pdfExportOptions.value)
    isShowPdfExportDialog.value = true
  }

  const isShowAboutDialog = ref(false)
  const toggleShowAboutDialog = useToggle(isShowAboutDialog)

  const isShowFundDialog = ref(false)
  const toggleShowFundDialog = useToggle(isShowFundDialog)

  const isShowMarkdownHelpDialog = ref(false)
  const toggleShowMarkdownHelpDialog = useToggle(isShowMarkdownHelpDialog)

  const isShowEditorStateDialog = ref(false)
  const toggleShowEditorStateDialog = useToggle(isShowEditorStateDialog)

  const isShowPreferencesDialog = ref(false)
  const toggleShowPreferencesDialog = useToggle(isShowPreferencesDialog)

  const isShowKeyboardShortcutsDialog = ref(false)
  const toggleShowKeyboardShortcutsDialog = useToggle(isShowKeyboardShortcutsDialog)

  const isShowCommandPalette = ref(false)
  const toggleShowCommandPalette = useToggle(isShowCommandPalette)

  /** Component name to expand when opening the component dialog (e.g. 'MpProfile'). */
  const componentDialogTarget = ref<string | null>(null)

  function openComponentDialogWithTarget(target: string) {
    componentDialogTarget.value = target
    isShowComponentDialog.value = true
  }

  const aiDialogVisible = ref(false)
  const aiImageDialogVisible = ref(false)
  const aiVideoDialogVisible = ref(false)
  const videoReference = ref<{ image: string, prompt: string }>()

  function toggleAIDialog(value?: boolean) {
    const next = value ?? !aiDialogVisible.value
    if (next)
      closeAIPanel()
    aiDialogVisible.value = next
  }

  function toggleAIImageDialog(value?: boolean) {
    const next = value ?? !aiImageDialogVisible.value
    if (next)
      closeAIPanel()
    aiImageDialogVisible.value = next
  }

  function openVideo(image = ``, prompt = ``) {
    closeAIPanel()
    if (image)
      videoReference.value = { image, prompt }
    aiVideoDialogVisible.value = true
  }

  function closeAIPanel() {
    aiDialogVisible.value = false
    aiImageDialogVisible.value = false
    aiVideoDialogVisible.value = false
    videoReference.value = undefined
  }

  const searchTabRequest = ref<{ word: string, showReplace: boolean, findInSelection: boolean } | null>(null)

  function openSearchTab(searchWord: string = '', showReplace: boolean = false, findInSelection: boolean = false) {
    searchTabRequest.value = { word: searchWord, showReplace, findInSelection }
  }

  function clearSearchTabRequest() {
    searchTabRequest.value = null
  }

  /** Incremented to request go-to-line from Footer. */
  const goToLineRequest = ref(0)

  function requestGoToLine() {
    goToLineRequest.value++
  }

  let splitCollapsedByResize = false

  function handleResize() {
    const wasMobile = isMobile.value
    isMobile.value = window.innerWidth <= 768

    if (!wasMobile && isMobile.value && viewMode.value === `split`) {
      // Desktop → mobile while split: collapse to edit and remember for restore
      viewMode.value = `edit`
      splitCollapsedByResize = true
    }
    else if (wasMobile && !isMobile.value && splitCollapsedByResize) {
      // Mobile → desktop after resize collapse: restore split
      viewMode.value = `split`
      splitCollapsedByResize = false
    }
  }

  onMounted(() => {
    handleResize()
    window.addEventListener(`resize`, handleResize)
  })

  onBeforeUnmount(() => {
    window.removeEventListener(`resize`, handleResize)
  })

  return {
    isDark,
    showAIToolbox,
    hasShownAIToolboxHint,
    isOpenRightSlider,
    isOpenInspector,
    activeInspectorTab,
    isOpenPostSlider,
    isMobile,
    viewMode,
    previewDevice,
    isOpenFolderPanel,
    isOpenEmojiManager,
    isOpenSidebar,
    activeSidebarTab,
    sidebarWidth,
    inspectorWidth,
    openSidebarTab,
    closeSidebar,
    toggleSidebar,
    openInspectorTab,
    closeInspector,
    toggleInspector,
    enableImageReupload,
    enableScrollSync,
    copyMode,
    copyRequest,
    copyRequestMode,
    requestCopy,

    isShowCssEditor,
    toggleShowCssEditor,
    isShowTableEditDialog,
    openTableEditDialog,
    closeTableEditDialog,
    isShowUploadImgDialog,
    toggleShowUploadImgDialog,
    isShowFormulaEditorDialog,
    formulaEditorValue,
    formulaEditorDisplayMode,
    formulaEditorSourceRaw,
    openFormulaEditor,
    closeFormulaEditor,
    isShowImportMdDialog,
    toggleShowImportMdDialog,
    importMdOpenUrl,
    isShowLocalImageUpload,
    toggleShowLocalImageUpload,
    localImageUploadData,
    isShowTemplateDialog,
    toggleShowTemplateDialog,
    isShowComponentDialog,
    toggleShowComponentDialog,
    isShowMarketplaceDialog,
    marketplaceDialogTab,
    marketplaceDialogView,
    openMarketplaceDialog,
    isShowSyncDialog,
    toggleShowSyncDialog,
    isShowAccountDialog,
    toggleShowAccountDialog,
    isShowShareDialog,
    shareDialogInitialTab,
    openShareDialog,
    isShowPdfExportDialog,
    openPdfExportDialog,
    pdfExportOptions,
    isShowAboutDialog,
    toggleShowAboutDialog,
    isShowFundDialog,
    toggleShowFundDialog,
    isShowMarkdownHelpDialog,
    toggleShowMarkdownHelpDialog,
    isShowEditorStateDialog,
    toggleShowEditorStateDialog,
    isShowPreferencesDialog,
    toggleShowPreferencesDialog,
    isShowKeyboardShortcutsDialog,
    toggleShowKeyboardShortcutsDialog,
    isShowCommandPalette,
    toggleShowCommandPalette,
    componentDialogTarget,
    openComponentDialogWithTarget,
    aiDialogVisible,
    toggleAIDialog,
    aiImageDialogVisible,
    toggleAIImageDialog,
    aiVideoDialogVisible,
    videoReference,
    openVideo,
    closeAIPanel,

    searchTabRequest,
    openSearchTab,
    clearSearchTabRequest,
    goToLineRequest,
    requestGoToLine,

    toggleDark,
    toggleAIToolbox,
    toggleImageReupload,
    toggleScrollSync,
    toggleShowEmojiManager,
    setViewMode,
    setPreviewDevice,
    togglePreviewDevice,
  }
})
