import type { RendererAPI } from '@md/shared/types'
import type { ReadTimeResults } from '@md/shared/utils/readingTime'
import DOMPurify from 'isomorphic-dompurify'
import { stripBreakBeforeInlineKatex } from './mathDetection'
import { extractProtectedHtml } from './protectedHtml'

/**
 * DOMPurify v3.1.7+ strips foreignObject content.
 * https://github.com/kkomelin/isomorphic-dompurify/pull/290
 * https://github.com/cure53/DOMPurify/issues/1152
 * Diagram extensions therefore mark their output with `protectHtml`; it is
 * taken out before sanitizing and put back after.
 */
export function sanitizeHtml(html: string): string {
  const { html: unprotected, restore } = extractProtectedHtml(html)
  return restore(DOMPurify.sanitize(unprotected, { ADD_TAGS: [`mp-common-profile`] }))
}

export function renderMarkdown(raw: string, renderer: RendererAPI) {
  const { markdownContent, readingTime }
    = renderer.parseFrontMatterAndContent(raw)

  // marked -> html
  let html = renderer.renderMarkdownToHtml(markdownContent)
  html = stripBreakBeforeInlineKatex(html)
  html = sanitizeHtml(html)
  return { html, readingTime }
}

export function postProcessHtml(baseHtml: string, reading: ReadTimeResults, renderer: RendererAPI): string {
  let html = baseHtml
  html = renderer.buildReadingTime(reading) + html
  html += renderer.buildFootnotes()
  html += renderer.buildAddition()
  html += `
    <style>
      .hljs.code__pre > .mac-sign {
        display: ${renderer.getOpts().isMacCodeBlock ? `flex` : `none`};
      }
    </style>
  `
  html += `
    <style>
      h2 strong {
        color: inherit !important;
      }
    </style>
  `
  return renderer.createContainer(html)
}

export function modifyHtmlContent(content: string, renderer: RendererAPI): string {
  const {
    markdownContent,
    readingTime: readingTimeResult,
  } = renderer.parseFrontMatterAndContent(content)

  let html = renderer.renderMarkdownToHtml(markdownContent)
  html = stripBreakBeforeInlineKatex(html)
  html = sanitizeHtml(html)
  return postProcessHtml(html, readingTimeResult, renderer)
}
