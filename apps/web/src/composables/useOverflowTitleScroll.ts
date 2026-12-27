const SCROLL_DELAY_MS = 250
const MIN_DURATION_MS = 1200
const MAX_DURATION_MS = 8000
const PX_PER_MS = 30

function titleOverflow(track: HTMLElement) {
  const inner = track.firstElementChild as HTMLElement | null
  const contentWidth = inner?.scrollWidth ?? track.scrollWidth
  return Math.ceil(contentWidth - track.clientWidth)
}

/**
 * Scroll a truncated title on hover so the full text can be read.
 * Only runs when the title actually overflows its track.
 */
export function useOverflowTitleScroll() {
  const scrollingId = ref<string | null>(null)
  const offset = ref(0)
  const duration = ref(0)
  let timer = 0
  let token = 0

  function prefersReducedMotion() {
    return typeof window !== `undefined`
      && window.matchMedia(`(prefers-reduced-motion: reduce)`).matches
  }

  function titleStyle(id: string) {
    if (scrollingId.value !== id)
      return undefined
    if (!duration.value && !offset.value)
      return undefined
    return {
      transform: `translateX(-${offset.value}px)`,
      transition: duration.value ? `transform ${duration.value}ms linear` : undefined,
    }
  }

  function stop() {
    token += 1
    window.clearTimeout(timer)
    duration.value = 0
    scrollingId.value = null
    nextTick(() => {
      offset.value = 0
    })
  }

  function start(id: string, track: HTMLElement | null) {
    if (!track)
      return

    // Measure while the title is still truncated. Switching to nowrap can
    // briefly report a stale width before the full text is laid out.
    const truncatedOverflow = titleOverflow(track)
    if (truncatedOverflow <= 1)
      return

    const current = ++token
    window.clearTimeout(timer)
    duration.value = 0
    offset.value = 0
    scrollingId.value = id

    if (prefersReducedMotion())
      return

    nextTick(() => {
      if (current !== token)
        return
      const overflow = Math.max(truncatedOverflow, titleOverflow(track))
      const nextDuration = Math.min(MAX_DURATION_MS, Math.max(MIN_DURATION_MS, overflow * PX_PER_MS))
      timer = window.setTimeout(() => {
        if (current !== token)
          return
        duration.value = nextDuration
        requestAnimationFrame(() => {
          if (current !== token)
            return
          offset.value = overflow
        })
      }, SCROLL_DELAY_MS)
    })
  }

  onUnmounted(() => {
    token += 1
    window.clearTimeout(timer)
  })

  return { scrollingId, titleStyle, start, stop }
}
