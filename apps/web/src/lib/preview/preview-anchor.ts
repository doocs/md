/** Id referenced by an in-page `href`, or null when the link leaves the article. */
export function hashTargetId(href: string | null | undefined): string | null {
  if (!href || !href.startsWith(`#`) || href.length < 2)
    return null
  const raw = href.slice(1)
  try {
    return decodeURIComponent(raw)
  }
  catch {
    return raw
  }
}

/**
 * Find `id` inside the article root. `document.getElementById` would return
 * the first match on the page, including a hidden history preview that shares
 * the same footnote id, and the visible preview would not move.
 */
export function findAnchorElement(root: ParentNode, id: string): HTMLElement | null {
  if (!id)
    return null
  const escaped = id.replace(/\\/g, `\\\\`).replace(/"/g, `\\"`)
  const found = root.querySelector(`[id="${escaped}"]`)
  return found instanceof HTMLElement ? found : null
}

function canScrollY(node: HTMLElement): boolean {
  const overflow = getComputedStyle(node).overflowY
  if (overflow !== `auto` && overflow !== `scroll` && overflow !== `overlay`)
    return false
  return node.scrollHeight > node.clientHeight + 1
}

/** Scroll the nearest preview scroller so `target` sits just below its top edge. */
export function scrollPreviewTarget(target: HTMLElement, boundary: HTMLElement | null) {
  let node = target.parentElement
  while (node) {
    if (canScrollY(node)) {
      const top = target.getBoundingClientRect().top - node.getBoundingClientRect().top + node.scrollTop - 8
      node.scrollTo({ top: Math.max(0, top), behavior: `smooth` })
      return
    }
    if (boundary && node === boundary)
      break
    node = node.parentElement
  }
  target.scrollIntoView({ behavior: `smooth`, block: `start` })
}
