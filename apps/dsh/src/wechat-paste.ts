/**
 * Turn preview HTML into the fragment the editor's Copy button puts on the clipboard.
 *
 * WeChat's editor drops `<style>` and class-only rules, so a styled preview pasted
 * from a file looks nothing like that button. This runs the same juice inline pass
 * and the same structure fixes (blockquote, code width, list nesting, spacers).
 */

import { prepareMathFormulasForWeChat, sanitizeSvgsForWeChat } from '@md/wechat-svg'
import {
  applyWeChatStructureFixes,
  createEmptyNode,
  modifyHtmlStructure,
  promoteSvgHtmlLabels,
  sanitizeHtmlCssForJuice,
  solveWeChatImage,
  stripFontFamilyForJuiceFallback,
  stripInvalidCssForJuice,
} from '../../web/src/services/export/clipboard-dom'
import { captureDomGlobals, installDomWindow, restoreDomGlobals } from './dom-shims'

interface PasteStyle {
  primaryColor: string
  fontFamily: string
  fontSize: string
  lineHeight: string
  blockSpacing: string
}

const JUICE_OPTIONS = {
  inlinePseudoElements: true,
  preserveImportant: true,
  resolveCSSVariables: false,
} as const

/** Same rewrite as the editor copy path in `share-styles.ts`. */
function stripOutputScope(css: string): string {
  return css
    .replace(/#output\s*\{/g, `body {`)
    .replace(/#output\s+/g, ``)
    .replace(/^#output\s*/gm, ``)
}

async function loadJuice(): Promise<(html: string, options: object) => string> {
  const mod = await import(`juice`)
  const juice = (mod as { default?: (html: string, options: object) => string }).default ?? mod
  return juice as (html: string, options: object) => string
}

function mergeCss(html: string, juice: (html: string, options: object) => string): string {
  const sanitized = sanitizeHtmlCssForJuice(html)
  const attempts = [
    () => juice(sanitized, JUICE_OPTIONS),
    () => juice(sanitized, { ...JUICE_OPTIONS, inlinePseudoElements: false }),
    () => juice(stripFontFamilyForJuiceFallback(sanitized), { ...JUICE_OPTIONS, inlinePseudoElements: false }),
  ]

  for (const attempt of attempts) {
    try {
      return attempt()
    }
    catch {
      // Juice rejects some Mermaid / font-family CSS; the next attempt drops more of it.
    }
  }

  return sanitized
}

const DIAGRAM_SVG = `.mermaid-diagram > svg, .plantuml-diagram > svg, .infographic-diagram > svg`
const WECHAT_COLUMN_PX = 677

/**
 * Keep each diagram in its own box. A later `height: auto` plus
 * `overflow: visible` lets one SVG paint over the next one.
 */
function lockDiagramFrames(root: ParentNode) {
  root.querySelectorAll(DIAGRAM_SVG).forEach((node) => {
    const svg = node as SVGSVGElement
    const parts = (svg.getAttribute(`viewBox`) ?? ``).trim().split(/[\s,]+/).map(Number)
    if (parts.length !== 4 || !(parts[2] > 0) || !(parts[3] > 0))
      return

    const width = Math.min(parts[2], WECHAT_COLUMN_PX)
    const height = width * (parts[3] / parts[2])
    const widthPx = Math.max(1, Math.round(width))
    const heightPx = Math.max(1, Math.round(height))
    svg.setAttribute(`width`, String(widthPx))
    svg.setAttribute(`height`, String(heightPx))
    svg.setAttribute(`overflow`, `hidden`)
    svg.style.display = `block`
    svg.style.width = `${widthPx}px`
    svg.style.maxWidth = `100%`
    svg.style.height = `${heightPx}px`
    svg.style.overflow = `hidden`
  })
}

/**
 * Inline theme CSS and apply the WeChat paste fixes.
 * @param articleHtml preview markup (`section.container` and its children)
 * @param css merged theme CSS, still scoped with `#output` where the editor scopes it
 */
export async function toWechatPasteHtml(articleHtml: string, css: string, style: PasteStyle): Promise<string> {
  const { JSDOM } = await import(`jsdom`)
  const dom = new JSDOM(`<!DOCTYPE html><html><body><section id="output"></section></body></html>`)
  const previous = captureDomGlobals()
  installDomWindow(dom.window)

  try {
    const output = dom.window.document.getElementById(`output`)
    if (!output)
      return articleHtml

    const sheet = dom.window.document.createElement(`style`)
    sheet.textContent = stripOutputScope(css)
    output.append(sheet, dom.window.document.createRange().createContextualFragment(articleHtml))

    stripInvalidCssForJuice(output)
    const juice = await loadJuice()
    output.innerHTML = modifyHtmlStructure(mergeCss(output.innerHTML, juice))
    output.querySelectorAll(`a[href^="#"]`).forEach((anchor: Element) => anchor.removeAttribute(`href`))

    output.innerHTML = output.innerHTML
      .replace(/([^-])top:(.*?)em/g, `$1transform: translateY($2em)`)
      .replace(/hsl\(var\(--foreground\)\)/g, `#3f3f3f`)
      .replace(/var\(--blockquote-background\)/g, `#f7f7f7`)
      .replace(/var\(--md-primary-color\)/g, style.primaryColor)
      .replace(/var\(--md-font-family\)/g, style.fontFamily)
      .replace(/var\(--md-font-size\)/g, style.fontSize)
      .replace(/var\(--md-line-height\)/g, style.lineHeight)
      .replace(/var\(--md-block-spacing\)/g, style.blockSpacing)
      .replace(/--md-primary-color:.+?;/g, ``)
      .replace(/--md-font-family:.+?;/g, ``)
      .replace(/--md-font-size:.+?;/g, ``)
      .replace(/--md-line-height:.+?;/g, ``)
      .replace(/--md-block-spacing:.+?;/g, ``)
      .replace(/--md-link-color:.+?;/g, ``)
      .replace(/--md-blockquote-background:.+?;/g, ``)
      .replace(/<span class="nodeLabel"([^>]*)><p[^>]*>(.*?)<\/p><\/span>/g, `<span class="nodeLabel"$1>$2</span>`)
      .replace(/<span class="edgeLabel"([^>]*)><p[^>]*>(.*?)<\/p><\/span>/g, `<span class="edgeLabel"$1>$2</span>`)

    solveWeChatImage(output)
    output.insertBefore(createEmptyNode(), output.firstChild)
    output.appendChild(createEmptyNode())
    promoteSvgHtmlLabels(output)
    await sanitizeSvgsForWeChat(output)
    await prepareMathFormulasForWeChat(output)
    applyWeChatStructureFixes(output)
    lockDiagramFrames(output)

    return output.innerHTML
  }
  finally {
    restoreDomGlobals(previous)
    dom.window.close()
  }
}
