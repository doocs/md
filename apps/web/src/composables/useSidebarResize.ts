import type { Ref } from 'vue'

interface SidebarResizeOptions {
  width: Ref<number>
  minWidth: number
  maxWidth: number
  side: 'left' | 'right'
  getMaxWidth?: () => number
}

export function useSidebarResize(options: SidebarResizeOptions) {
  const isDragging = ref(false)
  let startX = 0
  let startWidth = 0
  let activePointerId: number | null = null
  let previousCursor = ''
  let previousUserSelect = ''

  function resolveMaxWidth() {
    const requested = options.getMaxWidth?.() ?? options.maxWidth
    return Math.max(options.minWidth, Math.min(options.maxWidth, Math.floor(requested)))
  }

  function clampWidth(value: number) {
    return Math.min(resolveMaxWidth(), Math.max(options.minWidth, Math.round(value)))
  }

  function setClampedWidth(value: number) {
    const next = clampWidth(value)
    if (next !== options.width.value)
      options.width.value = next
  }

  function stopDragging() {
    if (!isDragging.value)
      return
    isDragging.value = false
    activePointerId = null
    if (typeof document !== `undefined`) {
      document.body.style.cursor = previousCursor
      document.body.style.userSelect = previousUserSelect
    }
  }

  function onPointerDown(event: PointerEvent) {
    if (event.button !== 0)
      return
    event.preventDefault()
    const handle = event.currentTarget as HTMLElement | null
    handle?.setPointerCapture?.(event.pointerId)
    activePointerId = event.pointerId
    startX = event.clientX
    startWidth = clampWidth(options.width.value)
    isDragging.value = true
    if (typeof document !== `undefined`) {
      previousCursor = document.body.style.cursor
      previousUserSelect = document.body.style.userSelect
      document.body.style.cursor = `col-resize`
      document.body.style.userSelect = `none`
    }
  }

  function onPointerMove(event: PointerEvent) {
    if (!isDragging.value || event.pointerId !== activePointerId)
      return
    const delta = options.side === `left`
      ? event.clientX - startX
      : startX - event.clientX
    setClampedWidth(startWidth + delta)
  }

  function onPointerEnd(event: PointerEvent) {
    if (event.pointerId !== activePointerId)
      return
    const handle = event.currentTarget as HTMLElement | null
    if (handle?.hasPointerCapture?.(event.pointerId))
      handle.releasePointerCapture(event.pointerId)
    stopDragging()
  }

  function onKeyDown(event: KeyboardEvent) {
    const step = event.shiftKey ? 32 : 8
    const current = clampWidth(options.width.value)
    if (event.key === `ArrowRight`) {
      event.preventDefault()
      setClampedWidth(current + (options.side === `left` ? step : -step))
    }
    else if (event.key === `ArrowLeft`) {
      event.preventDefault()
      setClampedWidth(current + (options.side === `left` ? -step : step))
    }
    else if (event.key === `Home`) {
      event.preventDefault()
      setClampedWidth(options.minWidth)
    }
    else if (event.key === `End`) {
      event.preventDefault()
      setClampedWidth(resolveMaxWidth())
    }
  }

  onBeforeUnmount(stopDragging)

  return {
    isDragging,
    onPointerDown,
    onPointerMove,
    onPointerEnd,
    onKeyDown,
  }
}
