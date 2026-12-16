import { hydratePendingInfographicDiagrams, hydratePendingPlantUmlDiagrams } from '@md/core/extensions'
import { applyExportLayout } from './apply-export-layout'

export interface GetHtmlContentOptions {
  themeMode?: `light` | `dark`
  /** Wrap wide tables/code for static exports (PDF/HTML). */
  staticLayout?: boolean
}

/** Get export HTML content. */
export function getHtmlContent(options?: GetHtmlContentOptions): string {
  const element = document.querySelector(`#output`)
  if (!element)
    return ``
  const clone = element.cloneNode(true) as HTMLElement
  clone.querySelectorAll(`.diagram-download-bar`).forEach(el => el.remove())
  hydratePendingInfographicDiagrams(
    clone,
    options?.themeMode ? { themeMode: options.themeMode } : undefined,
  )
  hydratePendingPlantUmlDiagrams(clone)
  if (options?.staticLayout)
    applyExportLayout(clone)
  return clone.innerHTML
}
