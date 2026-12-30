import type { Options } from 'html-to-image'
import { stripUnresolvedAsyncPlaceholders } from '@/lib/preview/preview-ready'
import {
  applyExportLayout,
  getPngCaptureBackgroundColor,
  getPngCaptureStyles,
  PNG_CAPTURE_ROOT_CLASS,
} from './apply-export-layout'

export type PreviewDevice = `desktop` | `mobile`

// html-to-image v2 defaults to 30 seconds, which is too short for full-length
// PNG exports on slower devices.
const PNG_CAPTURE_TIMEOUT_MS = 120_000

export interface OffScreenPreview {
  /** The `.preview` shell handed to html-to-image; includes the export padding. */
  el: HTMLElement
  /** The cloned `#output` root. Its direct children are the atomic content blocks. */
  content: HTMLElement
  cleanup: () => void
}

/**
 * Clone the live preview into a fixed-width off-screen host.
 *
 * Capturing a clone rather than the live preview keeps the on-screen editor
 * untouched while the export rewrites scroll containers and drops unresolved
 * async placeholders.
 */
export async function createOffScreenPreview(
  previewDevice: PreviewDevice,
): Promise<OffScreenPreview | null> {
  const output = document.getElementById(`output`)
  if (!output)
    return null

  const isDarkApp = document.documentElement.classList.contains(`dark`)
  const useNightPreview = isDarkApp
    && document.getElementById(`output-wrapper`)?.classList.contains(`output_night`)
  const width = previewDevice === `mobile` ? `375px` : `750px`

  const host = document.createElement(`div`)
  host.setAttribute(`data-png-export-host`, ``)
  host.style.cssText = `position:fixed;left:-99999px;top:0;z-index:-1;visibility:visible;pointer-events:none;`
  host.innerHTML = await getPngCaptureStyles()

  const wrapper = document.createElement(`div`)
  wrapper.className = useNightPreview ? `output_night` : ``
  wrapper.style.width = width

  const preview = document.createElement(`div`)
  preview.className = `preview border-x shadow-xl mx-auto`
  preview.style.width = width
  preview.style.margin = `0`

  const content = output.cloneNode(true) as HTMLElement
  content.removeAttribute(`id`)
  content.classList.add(PNG_CAPTURE_ROOT_CLASS)
  content.style.width = `100%`
  content.querySelectorAll(`.diagram-download-bar`).forEach(el => el.remove())
  stripUnresolvedAsyncPlaceholders(content)
  applyExportLayout(content)

  preview.appendChild(content)
  wrapper.appendChild(preview)
  host.appendChild(wrapper)
  document.body.appendChild(host)

  return {
    el: preview,
    content,
    cleanup: () => host.remove(),
  }
}

export function getPngCaptureOptions(): Options {
  return {
    backgroundColor: getPngCaptureBackgroundColor(),
    // v2 rejects the whole capture when an image fails to decode. Keep the
    // previous best-effort behavior so one bad asset does not block export.
    onImageErrorHandler: () => {},
    skipFonts: true,
    pixelRatio: Math.max(window.devicePixelRatio || 1, 2),
    style: { margin: `0` },
    timeout: PNG_CAPTURE_TIMEOUT_MS,
  }
}
