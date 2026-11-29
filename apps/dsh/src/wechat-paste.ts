/**
 * Turn preview HTML into the fragment the editor's Copy button puts on the clipboard.
 *
 * WeChat's editor drops `<style>` and class-only rules, so a styled preview pasted
 * from a file looks nothing like that button. This runs the same juice inline pass
 * and the same structure fixes (blockquote, code width, list nesting, spacers).
 */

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

interface JsdomWindow {
  document: Document
  HTMLElement: typeof HTMLElement
  Node: typeof Node
  close: () => void
}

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

interface DomGlobals {
  document?: Document
  window?: JsdomWindow
  HTMLElement?: typeof HTMLElement
  Node?: typeof Node
}

/**
 * Inline theme CSS and apply the WeChat paste fixes.
 * @param articleHtml preview markup (`section.container` and its children)
 * @param css merged theme CSS, still scoped with `#output` where the editor scopes it
 */
export async function toWechatPasteHtml(articleHtml: string, css: string, style: PasteStyle): Promise<string> {
  const { JSDOM } = await import(`jsdom`)
  const dom = new JSDOM(`<!DOCTYPE html><html><body><section id="output"></section></body></html>`)
  const globals = globalThis as unknown as DomGlobals
  const previous: DomGlobals = {
    document: globals.document,
    window: globals.window,
    HTMLElement: globals.HTMLElement,
    Node: globals.Node,
  }

  globals.window = dom.window
  globals.document = dom.window.document
  globals.HTMLElement = dom.window.HTMLElement
  globals.Node = dom.window.Node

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

    solveWeChatImage(output)
    output.insertBefore(createEmptyNode(), output.firstChild)
    output.appendChild(createEmptyNode())
    promoteSvgHtmlLabels(output)
    applyWeChatStructureFixes(output)

    return output.innerHTML
  }
  finally {
    globals.document = previous.document
    globals.window = previous.window
    globals.HTMLElement = previous.HTMLElement
    globals.Node = previous.Node
    dom.window.close()
  }
}
