import type { PdfExportOptions } from '@/services/export'
import { DEFAULT_PDF_EXPORT_OPTIONS, normalizePdfExportOptions } from '@/services/export'
import { store } from '@/storage'
import { addPrefix } from '@/storage/prefix'

export type SidebarView = `posts` | `folder` | `outline` | `ai`
export type RightSidebarView = `style` | `css` | `emoji`

/** Global UI state: dark mode, sidebars, dialogs, view mode, etc. */
export const useUIStore = defineStore(`ui`, () => {
  const isDark = useDark()
  const toggleDark = useToggle(isDark)

  const showAIToolbox = store.reactive(`showAIToolbox`, true)
  const toggleAIToolbox = useToggle(showAIToolbox)

  const hasShownAIToolboxHint = store.reactive(`hasShownAIToolboxHint`, false)

  const isMobile = store.reactive(`isMobile`, false)

  const sidebarOpen = store.reactive(addPrefix(`sidebar_open`), true)
  const sidebarView = store.reactive<SidebarView>(addPrefix(`sidebar_view`), `posts`)
  const rightSidebarView = store.reactive<RightSidebarView | ``>(addPrefix(`right_sidebar_view`), ``)
  /** Mobile drawers stay closed until the user opens them. */
  const mobileLeftDrawer = ref<SidebarView | null>(null)

  function readStoredFlag(key: string): boolean | null {
    const raw = store.getSync(key)
    if (raw == null)
      return null
    try {
      return JSON.parse(raw) === true
    }
    catch {
      return raw === `true`
    }
  }

  // Carry over the previous per-panel flags the first time the new keys appear.
  if (store.getSync(addPrefix(`right_sidebar_view`)) == null) {
    if (readStoredFlag(`isShowCssEditor`))
      rightSidebarView.value = `css`
    else if (readStoredFlag(addPrefix(`is_open_emoji_manager`)))
      rightSidebarView.value = `emoji`
    else if (readStoredFlag(addPrefix(`is_open_right_slider`)))
      rightSidebarView.value = `style`
  }

  function setSidebarView(view: SidebarView) {
    sidebarView.value = view
    if (isMobile.value)
      mobileLeftDrawer.value = view
    else
      sidebarOpen.value = true
  }

  function toggleSidebarView(view: SidebarView) {
    if (isMobile.value) {
      mobileLeftDrawer.value = mobileLeftDrawer.value === view ? null : view
      if (mobileLeftDrawer.value)
        sidebarView.value = view
      return
    }

    if (sidebarOpen.value && sidebarView.value === view) {
      sidebarOpen.value = false
      return
    }

    sidebarView.value = view
    sidebarOpen.value = true
  }

  function toggleSidebar() {
    if (isMobile.value) {
      mobileLeftDrawer.value = mobileLeftDrawer.value ? null : sidebarView.value
      return
    }
    sidebarOpen.value = !sidebarOpen.value
  }

  function closeMobileLeftDrawer() {
    mobileLeftDrawer.value = null
  }

  function setRightSidebarView(view: RightSidebarView | ``) {
    rightSidebarView.value = view
  }

  function toggleRightSidebarView(view: RightSidebarView) {
    rightSidebarView.value = rightSidebarView.value === view ? `` : view
  }

  const isOpenPostSlider = computed({
    get: () => isMobile.value
      ? mobileLeftDrawer.value === `posts`
      : sidebarOpen.value && sidebarView.value === `posts`,
    set: (open: boolean) => {
      if (open) {
        setSidebarView(`posts`)
        return
      }
      if (isMobile.value) {
        if (mobileLeftDrawer.value === `posts`)
          mobileLeftDrawer.value = null
        return
      }
      if (sidebarView.value === `posts`)
        sidebarOpen.value = false
    },
  })

  const isOpenFolderPanel = computed({
    get: () => isMobile.value
      ? mobileLeftDrawer.value === `folder`
      : sidebarOpen.value && sidebarView.value === `folder`,
    set: (open: boolean) => {
      if (open) {
        setSidebarView(`folder`)
        return
      }
      if (isMobile.value) {
        if (mobileLeftDrawer.value === `folder`)
          mobileLeftDrawer.value = null
        return
      }
      if (sidebarView.value === `folder`)
        sidebarOpen.value = false
    },
  })

  const isOpenRightSlider = computed({
    get: () => rightSidebarView.value === `style`,
    set: (open: boolean) => {
      if (open)
        rightSidebarView.value = `style`
      else if (rightSidebarView.value === `style`)
        rightSidebarView.value = ``
    },
  })

  const isShowCssEditor = computed({
    get: () => rightSidebarView.value === `css`,
    set: (open: boolean) => {
      if (open)
        rightSidebarView.value = `css`
      else if (rightSidebarView.value === `css`)
        rightSidebarView.value = ``
    },
  })

  const isOpenEmojiManager = computed({
    get: () => rightSidebarView.value === `emoji`,
    set: (open: boolean) => {
      if (open)
        rightSidebarView.value = `emoji`
      else if (rightSidebarView.value === `emoji`)
        rightSidebarView.value = ``
    },
  })

  function toggleShowEmojiManager(value?: boolean) {
    if (typeof value === `boolean`)
      isOpenEmojiManager.value = value
    else
      isOpenEmojiManager.value = !isOpenEmojiManager.value
  }

  function toggleShowCssEditor(value?: boolean) {
    if (typeof value === `boolean`)
      isShowCssEditor.value = value
    else
      isShowCssEditor.value = !isShowCssEditor.value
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

  const isShowPublishDialog = ref(false)
  function toggleShowPublishDialog(value?: boolean) {
    // COSE is a desktop browser extension, so keep publish unavailable on mobile.
    if (isMobile.value) {
      isShowPublishDialog.value = false
      return
    }
    isShowPublishDialog.value = value ?? !isShowPublishDialog.value
  }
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

  const aiPolishTick = ref(0)
  function requestAIPolish() {
    aiPolishTick.value += 1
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

    if (!wasMobile && isMobile.value) {
      // Publish depends on the COSE browser extension, which mobile browsers cannot use.
      isShowPublishDialog.value = false
      mobileLeftDrawer.value = null
    }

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

  watch(showAIToolbox, (visible) => {
    if (!visible && sidebarView.value === `ai`)
      sidebarView.value = `posts`
    if (!visible && mobileLeftDrawer.value === `ai`)
      mobileLeftDrawer.value = null
  })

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
    sidebarOpen,
    sidebarView,
    rightSidebarView,
    mobileLeftDrawer,
    setSidebarView,
    toggleSidebarView,
    toggleSidebar,
    closeMobileLeftDrawer,
    setRightSidebarView,
    toggleRightSidebarView,
    isOpenRightSlider,
    isOpenPostSlider,
    isMobile,
    viewMode,
    previewDevice,
    isOpenFolderPanel,
    isOpenEmojiManager,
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
    isShowPublishDialog,
    toggleShowPublishDialog,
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
    aiPolishTick,
    requestAIPolish,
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
