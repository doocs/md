import { getDefaultContent } from '@/assets/example/default-content'
import { t } from '@/i18n/translate'
import { useConfirmStore } from '@/stores/confirm'
import { useEditorStore } from '@/stores/editor'
import { usePostStore } from '@/stores/post'

export function useEditorDocumentActions() {
  const editorStore = useEditorStore()
  const postStore = usePostStore()
  const confirmStore = useConfirmStore()

  async function formatContent() {
    const doc = await editorStore.formatContent()
    if (doc && postStore.currentPost)
      postStore.updatePostContent(postStore.currentPostId, doc)
    return doc
  }

  function applyResetContent() {
    editorStore.importContent(getDefaultContent())
    toast.success(t('store.editor.contentReset'))
  }

  function resetContent() {
    const current = editorStore.getContent()
    if (!current.trim() || current === getDefaultContent()) {
      applyResetContent()
      return
    }

    confirmStore.confirm({
      title: t('confirm.tip'),
      description: t('confirm.resetContent'),
      destructive: true,
      onConfirm: applyResetContent,
    })
  }

  function clearContent() {
    if (!editorStore.getContent().trim())
      return

    confirmStore.confirm({
      title: t('confirm.tip'),
      description: t('confirm.clearContent'),
      destructive: true,
      onConfirm: () => editorStore.clearContent(),
    })
  }

  return {
    formatContent,
    resetContent,
    clearContent,
  }
}
