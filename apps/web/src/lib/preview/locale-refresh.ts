const FOOTNOTE_MARK = `[^`
const SLIDER_MARK = `<![`
const COMPONENT_MARK = /<[A-Z]/

export interface LocalePreviewRefreshOptions {
  countStatus: boolean
  citeStatus: boolean
  root?: ParentNode | null
}

/**
 * Locale changes only need a preview rebuild when the article currently shows
 * locale-dependent copy: footnotes, sliders, reading-time, pending diagrams,
 * or unfinished math.
 */
export function previewNeedsLocaleRefresh(
  content: string,
  options: LocalePreviewRefreshOptions,
): boolean {
  if (options.countStatus || options.citeStatus)
    return true
  if (content.includes(FOOTNOTE_MARK) || content.includes(SLIDER_MARK) || COMPONENT_MARK.test(content))
    return true

  const root = options.root
  if (!root)
    return false

  return Boolean(
    root.querySelector(`[data-md-diagram-state="loading"], [data-md-diagram-state="error"], .katex-pending`),
  )
}
