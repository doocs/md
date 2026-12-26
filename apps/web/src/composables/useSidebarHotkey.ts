import { useUIStore } from '@/stores/ui'

/** Toggle the left sidebar with Mod+Shift+B. Ctrl/Cmd+B stays bold in the editor. */
export function useSidebarHotkey() {
  const uiStore = useUIStore()

  function onKeydown(event: KeyboardEvent) {
    if (!(event.metaKey || event.ctrlKey) || !event.shiftKey || event.altKey)
      return
    if (event.key.toLowerCase() !== `b`)
      return

    event.preventDefault()
    uiStore.toggleSidebar()
  }

  onMounted(() => {
    document.addEventListener(`keydown`, onKeydown)
  })

  onBeforeUnmount(() => {
    document.removeEventListener(`keydown`, onKeydown)
  })
}
