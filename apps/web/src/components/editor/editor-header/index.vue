<script setup lang="ts">
import { Copy, ListTree, Loader2, Menu, Palette, PanelLeft } from '@lucide/vue'
import { defineAsyncComponent } from 'vue'
import AIIcon from '@/components/icons/AIIcon.vue'
import { useEditorRefresh } from '@/composables/useEditorRefresh'
import { delay } from '@/lib/delay'
import { stripUnresolvedAsyncPlaceholders } from '@/lib/preview/preview-ready'
import { generatePureHTML, processClipboardContent } from '@/services/export'
import { useEditorStore } from '@/stores/editor'
import { useExportStore } from '@/stores/export'
import { useRenderStore } from '@/stores/render'
import { useThemeStore } from '@/stores/theme'
import { useUIStore } from '@/stores/ui'
import EditDropdown from './EditDropdown.vue'
import FileDropdown from './FileDropdown.vue'
import FormatDropdown from './FormatDropdown.vue'
import HelpDropdown from './HelpDropdown.vue'
import InsertDropdown from './InsertDropdown.vue'
import StyleDropdown from './StyleDropdown.vue'
import logo from '/mpmd/logo.svg'

const emit = defineEmits([`startCopy`, `endCopy`])
const { t } = useI18n()
const AboutDialog = defineAsyncComponent(() => import('./AboutDialog.vue'))
const FundDialog = defineAsyncComponent(() => import('./FundDialog.vue'))
const EditorStateDialog = defineAsyncComponent(() => import('@/components/editor/dialogs/EditorStateDialog.vue'))
const PreferencesDialog = defineAsyncComponent(() => import('@/components/editor/dialogs/PreferencesDialog.vue'))
const MarkdownHelpDialog = defineAsyncComponent(() => import('./MarkdownHelpDialog.vue'))
const KeyboardShortcutsDialog = defineAsyncComponent(() => import('./KeyboardShortcutsDialog.vue'))
const AccountDialog = defineAsyncComponent(() => import('./AccountDialog.vue'))
const SyncDialog = defineAsyncComponent(() => import('./SyncDialog.vue'))
const ShareDialog = defineAsyncComponent(() => import('./ShareDialog.vue'))
const PdfExportDialog = defineAsyncComponent(() => import('@/components/editor/dialogs/PdfExportDialog.vue'))

const editorStore = useEditorStore()
const themeStore = useThemeStore()
const renderStore = useRenderStore()
const uiStore = useUIStore()
const exportStore = useExportStore()
const { editorRefresh } = useEditorRefresh()

const { editor } = storeToRefs(editorStore)
const { output } = storeToRefs(renderStore)
const { primaryColor } = storeToRefs(themeStore)
const { isMobile, isOpenRightSlider, showAIToolbox, isShowSyncDialog, isShowAccountDialog, isShowShareDialog, isShowPdfExportDialog, isShowAboutDialog, isShowFundDialog, isShowEditorStateDialog, isShowPreferencesDialog, isShowMarkdownHelpDialog, isShowKeyboardShortcutsDialog, copyMode, copyRequest, copyRequestMode } = storeToRefs(uiStore)

const isCopying = ref(false)

const { copy: copyContent } = useClipboard({
  legacy: true,
})

const normalizeErrorMessage = (error: unknown) => (error instanceof Error ? error.message : String(error))

async function writeClipboardItems(items: ClipboardItem[]) {
  if (!navigator.clipboard?.write) {
    throw new Error(`Clipboard API not available.`)
  }

  await delay(0)
  await navigator.clipboard.write(items)
}

function fallbackCopyUsingExecCommand(htmlContent: string) {
  const selection = window.getSelection()

  if (!selection) {
    return false
  }

  const tempContainer = document.createElement(`div`)
  tempContainer.innerHTML = htmlContent
  tempContainer.style.position = `fixed`
  tempContainer.style.left = `-9999px`
  tempContainer.style.top = `0`
  tempContainer.style.opacity = `0`
  tempContainer.style.pointerEvents = `none`
  tempContainer.style.setProperty(`background-color`, `#ffffff`, `important`)
  tempContainer.style.setProperty(`color`, `#000000`, `important`)

  document.body.appendChild(tempContainer)
  let successful = false

  try {
    const range = document.createRange()
    range.selectNodeContents(tempContainer)
    selection.removeAllRanges()
    selection.addRange(range)

    successful = document.execCommand(`copy`)
  }
  catch {
    successful = false
  }
  finally {
    selection.removeAllRanges()
    tempContainer.remove()
  }

  return successful
}

async function copy() {
  isCopying.value = true

  if (copyMode.value === `md`) {
    try {
      const mdContent = editor.value?.state.doc.toString() || ``
      await copyContent(mdContent)
      toast.success(t(`toast.copiedMarkdown`))
    }
    catch (error) {
      toast.error(t(`toast.copyFailed`, { message: normalizeErrorMessage(error) }))
    }
    finally {
      isCopying.value = false
    }
    return
  }

  emit(`startCopy`)

  await nextTick()

  try {
    let processedClipboardContent: {
      html: string
      plainText: string
      hasPendingAsyncContent: boolean
    }

    try {
      processedClipboardContent = await processClipboardContent(primaryColor.value)
    }
    catch (error) {
      toast.error(t(`toast.processHtmlFailed`, { message: normalizeErrorMessage(error) }))
      editorRefresh()
      return
    }

    const clipboardDiv = document.getElementById(`output`)

    if (!clipboardDiv) {
      toast.error(t(`toast.outputAreaMissing`))
      editorRefresh()
      return
    }

    clipboardDiv.focus()
    window.getSelection()?.removeAllRanges()

    const temp = processedClipboardContent.html

    if (copyMode.value === `txt`) {
      try {
        if (typeof ClipboardItem === `undefined`) {
          throw new TypeError(`ClipboardItem is not supported in this browser.`)
        }

        const clipboardItem = new ClipboardItem({
          'text/html': new Blob([temp], { type: `text/html` }),
          'text/plain': new Blob([processedClipboardContent.plainText], { type: `text/plain` }),
        })

        await writeClipboardItems([clipboardItem])
      }
      catch (error) {
        const fallbackSucceeded = fallbackCopyUsingExecCommand(temp)
        if (!fallbackSucceeded) {
          window.getSelection()?.removeAllRanges()
          editorRefresh()
          toast.error(t(`toast.copyFailedContactDev`, { message: normalizeErrorMessage(error) }))
          return
        }
      }
    }

    if (copyMode.value === `html`) {
      await copyContent(temp)
    }
    else if (copyMode.value === `html-without-style`) {
      await copyContent(await generatePureHTML(editor.value!.state.doc.toString()))
    }
    else if (copyMode.value === `html-and-style`) {
      const html = exportStore.editorContent2HTML()
      if (processedClipboardContent.hasPendingAsyncContent) {
        const wrapper = document.createElement(`div`)
        wrapper.innerHTML = html
        stripUnresolvedAsyncPlaceholders(wrapper)
        await copyContent(wrapper.innerHTML)
      }
      else {
        await copyContent(html)
      }
    }

    if (processedClipboardContent.hasPendingAsyncContent) {
      toast.warning(t(`toast.asyncContentPending`))
    }
    else {
      toast.success(
        copyMode.value === `txt`
          ? t(`toast.copiedRendered`)
          : t(`toast.copiedHtml`),
      )
    }
    window.dispatchEvent(
      new CustomEvent(`copyToMp`, {
        detail: {
          content: output.value,
        },
      }),
    )
    editorRefresh()
  }
  catch (error) {
    toast.error(t(`toast.copyFailed`, { message: normalizeErrorMessage(error) }))
    editorRefresh()
  }
  finally {
    emit(`endCopy`)
    isCopying.value = false
  }
}

function handleCopy(mode: string) {
  copyMode.value = mode
  copy()
}

function copyToWeChat() {
  copyMode.value = 'txt'
  copy()
}

watch(copyRequest, (tick) => {
  if (!tick)
    return
  handleCopy(copyRequestMode.value)
})
</script>

<template>
  <header
    class="header-container flex h-9 items-center justify-between gap-2 px-2 relative"
  >
    <div class="flex min-w-0 items-center gap-1">
      <button
        type="button"
        class="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground md:hidden"
        :aria-label="t('layout.posts')"
        @click="uiStore.setSidebarView('posts')"
      >
        <PanelLeft class="size-4" />
      </button>
      <button
        type="button"
        class="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground md:hidden"
        :aria-label="t('layout.outline')"
        @click="uiStore.setSidebarView('outline')"
      >
        <ListTree class="size-4" />
      </button>
      <button
        v-if="showAIToolbox"
        type="button"
        class="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground md:hidden"
        :aria-label="t('layout.ai')"
        @click="uiStore.setSidebarView('ai')"
      >
        <AIIcon class="size-4" />
      </button>
      <img :src="logo" alt="" class="hidden size-4 md:block">
      <div class="hidden md:flex">
        <Menubar class="menubar h-7 border-0 bg-transparent p-0">
          <FileDropdown />
          <EditDropdown @copy="handleCopy" />
          <FormatDropdown />
          <InsertDropdown />
          <StyleDropdown />
          <HelpDropdown />
        </Menubar>
      </div>
    </div>

    <div class="md:hidden">
      <Menubar class="menubar border-0 p-0">
        <MenubarMenu>
          <MenubarTrigger
            class="h-7 w-7 justify-center rounded-md p-0 hover:bg-accent hover:text-accent-foreground"
            :aria-label="t('header.menu')"
          >
            <Menu class="size-4" />
          </MenubarTrigger>
          <MenubarContent align="start">
            <FileDropdown :as-sub="true" />
            <EditDropdown :as-sub="true" @copy="handleCopy" />
            <FormatDropdown :as-sub="true" />
            <InsertDropdown :as-sub="true" />
            <StyleDropdown :as-sub="true" />
            <HelpDropdown :as-sub="true" />
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    </div>

    <div class="flex items-center gap-1">
      <Button
        variant="ghost"
        class="h-7 max-md:w-7 max-md:px-0"
        :disabled="isCopying"
        :aria-busy="isCopying"
        :aria-label="t('menu.copyWechat')"
        :title="t('menu.copyWechat')"
        @click="copyToWeChat"
      >
        <Loader2 v-if="isCopying" class="h-3.5 w-3.5 animate-spin md:mr-1.5" />
        <Copy v-else class="h-3.5 w-3.5 md:hidden" />
        <span class="max-md:hidden text-xs">{{ t('header.copy') }}</span>
      </Button>

      <PostInfo v-if="!isMobile" />

      <Button
        variant="ghost"
        class="h-7 max-md:w-7 max-md:px-0"
        :class="{ 'bg-accent text-accent-foreground': isOpenRightSlider }"
        :aria-label="t('header.style')"
        @click="isOpenRightSlider = !isOpenRightSlider"
      >
        <Palette class="h-3.5 w-3.5 md:hidden" />
        <span class="max-md:hidden text-xs">{{ t('header.style') }}</span>
      </Button>
    </div>
  </header>

  <AboutDialog v-if="isShowAboutDialog" v-model:open="isShowAboutDialog" />
  <FundDialog v-if="isShowFundDialog" v-model:open="isShowFundDialog" />
  <EditorStateDialog v-if="isShowEditorStateDialog" v-model:open="isShowEditorStateDialog" />
  <PreferencesDialog v-model:open="isShowPreferencesDialog" />
  <MarkdownHelpDialog v-if="isShowMarkdownHelpDialog" v-model:open="isShowMarkdownHelpDialog" />
  <KeyboardShortcutsDialog v-if="isShowKeyboardShortcutsDialog" v-model:open="isShowKeyboardShortcutsDialog" />
  <AccountDialog v-if="isShowAccountDialog" v-model:open="isShowAccountDialog" />
  <SyncDialog v-if="isShowSyncDialog" v-model:open="isShowSyncDialog" />
  <ShareDialog v-if="isShowShareDialog" v-model:open="isShowShareDialog" />
  <PdfExportDialog v-if="isShowPdfExportDialog" v-model:open="isShowPdfExportDialog" />
</template>

<style lang="less" scoped>
.header-container {
  background: hsl(var(--titlebar));
  border-bottom: 1px solid hsl(var(--border));
  z-index: 50;
}

.menubar {
  user-select: none;

  :deep([data-radix-menubar-trigger]) {
    font-size: 0.75rem;
    font-weight: 500;
    padding: 0.25rem 0.5rem;
    border-radius: 4px;
    transition: background-color 0.15s ease, color 0.15s ease;
    position: relative;

    &:hover {
      background: hsl(var(--accent) / 0.8);
      color: hsl(var(--accent-foreground));
    }

    &[data-state='open'] {
      background: hsl(var(--accent));
      color: hsl(var(--accent-foreground));
    }
  }

  :deep([data-radix-menubar-content]) {
    animation: slideDownAndFade 0.2s cubic-bezier(0.16, 1, 0.3, 1);
  }

  :deep([data-radix-menubar-item]) {
    border-radius: 4px;
    transition: all 0.15s cubic-bezier(0.4, 0, 0.2, 1);

    &:hover {
      background: hsl(var(--accent) / 0.8);
    }
  }

  :deep([data-radix-menubar-sub-trigger]) {
    border-radius: 4px;
    transition: all 0.15s cubic-bezier(0.4, 0, 0.2, 1);

    &:hover {
      background: hsl(var(--accent) / 0.8);
    }
  }
}

kbd {
  display: inline-flex;
  justify-content: center;
  align-items: center;
  min-width: 1.5rem;
  height: 1.375rem;
  border: 1px solid hsl(var(--border));
  background: linear-gradient(to bottom, hsl(var(--muted)), hsl(var(--muted) / 0.9));
  padding: 0 0.375rem;
  border-radius: 4px;
  font-size: 0.6875rem;
  font-weight: 600;
  line-height: 1;
  font-family: ui-monospace, SFMono-Regular, 'SF Mono', Consolas, 'Liberation Mono', Menlo, monospace;
  box-shadow: 0 1px 0 hsl(var(--border)), inset 0 0.5px 0 hsl(var(--background));
  transition: all 0.15s cubic-bezier(0.4, 0, 0.2, 1);
  text-transform: uppercase;
  letter-spacing: 0.025em;
}

@keyframes slideDownAndFade {
  from {
    opacity: 0;
    transform: translateY(-4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 768px) {
  .menubar {
    flex-direction: column;
    align-items: flex-start;
    width: 100%;

    > * {
      justify-content: center;
    }
  }
}
</style>
