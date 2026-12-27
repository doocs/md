const REFRESH_INTERVAL_MS = 10_000

const timeTick = ref(0)
let started = false

/** Shared clock so every post-list relative time refreshes together. */
export function usePostListTimeTick() {
  if (!started) {
    started = true
    window.setInterval(() => {
      if (!document.hidden)
        timeTick.value++
    }, REFRESH_INTERVAL_MS)
  }
  return timeTick
}
