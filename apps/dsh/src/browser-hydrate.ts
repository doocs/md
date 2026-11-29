/**
 * Render math and diagrams the way the editor preview does, then stop.
 *
 * The editor parses Markdown into placeholders and lets MathJax, Mermaid,
 * PlantUML and infographic fill the live document. Node has no document, so
 * those paths used to leave source or a loading label. This opens a jsdom
 * window, loads MathJax when the article has formulas, parses while that
 * window is the global one, and waits until the placeholders have SVG.
 */

import { isAsyncDiagramPending, MD_DIAGRAM_STATE, MD_DIAGRAM_STATE_ATTR } from '@md/core/utils'
import { MATHJAX_CDN_URL } from '@md/core/utils/mathjax'
import { prepareDiagramSvgsForWeChat } from '@md/wechat-svg'
import DOMPurify from 'dompurify'
import { captureDomGlobals, expandCollapsedDiagramViewBoxes, installDomWindow, restoreDomGlobals } from './dom-shims'

const HYDRATE_TIMEOUT_MS = 20_000
const HYDRATE_POLL_MS = 50
const DIAGRAM_SELECTOR = `.mermaid-diagram, .plantuml-diagram, .infographic-diagram`
const MATHJAX_FETCH_TIMEOUT_MS = 20_000

interface RenderedMarkdown {
  html: string
  readingTime: unknown
}

let mathJaxSource: Promise<string> | null = null

export function articleNeedsBrowserHydration(markdown: string): boolean {
  return /```(?:mermaid|plantuml|infographic)\b/.test(markdown)
    || /\$\$[\s\S]+?\$\$/.test(markdown)
    || /\\\[[\s\S]+?\\\]/.test(markdown)
    || /\\\([\s\S]+?\\\)/.test(markdown)
    || /(?:^|[^\\$])\$[^$\n]+\$/.test(markdown)
}

function articleHasMath(markdown: string): boolean {
  return /\$\$[\s\S]+?\$\$/.test(markdown)
    || /\\\[[\s\S]+?\\\]/.test(markdown)
    || /\\\([\s\S]+?\\\)/.test(markdown)
    || /(?:^|[^\\$])\$[^$\n]+\$/.test(markdown)
}

function loadMathJaxSource(): Promise<string> {
  if (!mathJaxSource) {
    mathJaxSource = fetch(MATHJAX_CDN_URL, { signal: AbortSignal.timeout(MATHJAX_FETCH_TIMEOUT_MS) })
      .then(async (response) => {
        if (!response.ok)
          throw new Error(`HTTP ${response.status}`)
        return response.text()
      })
      .catch((error: unknown) => {
        mathJaxSource = null
        throw error
      })
  }
  return mathJaxSource
}

function diagramsStillLoading(output: ParentNode): boolean {
  for (const el of output.querySelectorAll(DIAGRAM_SELECTOR)) {
    if (isAsyncDiagramPending(el))
      return true
  }
  return false
}

function mathStillLoading(output: ParentNode): boolean {
  for (const el of output.querySelectorAll(`.katex-block, .katex-inline`)) {
    if (!el.querySelector(`svg, mjx-container`))
      return true
  }
  return false
}

/**
 * Infographic writes labels with `innerText`. jsdom keeps that value on the
 * getter but serializes an empty span, so the picture loses every caption.
 */
function materializeForeignObjectText(root: ParentNode) {
  root.querySelectorAll(`foreignObject span`).forEach((span) => {
    const node = span as HTMLElement
    // jsdom keeps the label on innerText and leaves textContent empty.
    // eslint-disable-next-line unicorn/prefer-dom-node-text-content
    const visible = node.innerText?.trim()
    if (visible && !(node.textContent ?? ``).trim())
      node.textContent = visible
  })
}

function stripUnresolved(output: ParentNode) {
  output.querySelectorAll(DIAGRAM_SELECTOR).forEach((el) => {
    if (el.querySelector(`svg, img`))
      return
    if (el.getAttribute(MD_DIAGRAM_STATE_ATTR) === MD_DIAGRAM_STATE.loading)
      el.remove()
  })
  output.querySelectorAll(`.katex-pending`).forEach((el) => {
    if (!el.querySelector(`svg, mjx-container`))
      el.remove()
  })
}

async function waitForHydration(output: ParentNode) {
  const deadline = Date.now() + HYDRATE_TIMEOUT_MS
  while (Date.now() < deadline) {
    if (!diagramsStillLoading(output) && !mathStillLoading(output))
      return
    await new Promise(resolve => setTimeout(resolve, HYDRATE_POLL_MS))
  }
}

/**
 * Mermaid calls `DOMPurify.addHook` on the package export. DOMPurify 3's Node
 * build is a factory, so copy the instance methods onto that function before
 * Mermaid loads. Browsers already export the instance.
 */
function bindDomPurifyFactory(root: object) {
  if (typeof DOMPurify !== `function` || typeof DOMPurify.addHook === `function`)
    return
  const instance = DOMPurify(root)
  DOMPurify.addHook = instance.addHook.bind(instance)
  DOMPurify.sanitize = instance.sanitize.bind(instance)
}

async function loadMathJax(window: { document: Document, MathJax?: unknown }, warnings: string[]) {
  const config = {
    tex: { tags: `ams` },
    svg: { fontCache: `none` },
    startup: { typeset: false },
  }
  ;(window as unknown as { MathJax: typeof config }).MathJax = config

  try {
    const source = await loadMathJaxSource()
    const script = window.document.createElement(`script`)
    script.textContent = source
    window.document.head.appendChild(script)
    const startup = (window as unknown as { MathJax?: { startup?: { promise?: Promise<void> } } }).MathJax?.startup?.promise
    await startup
  }
  catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    warnings.push(`MathJax could not be loaded, so formulas were left unresolved (${message})`)
  }
}

/**
 * Parse `render` while a jsdom window is installed, and return HTML whose
 * formulas and diagrams are already SVG.
 */
export async function hydrateBrowserHtml<T extends RenderedMarkdown>(
  markdown: string,
  render: () => T,
  warnings: string[],
): Promise<T> {
  const { JSDOM } = await import(`jsdom`)
  const dom = new JSDOM(`<!DOCTYPE html><html><head></head><body><section id="output"></section></body></html>`, {
    url: `https://md.doocs.org/`,
    pretendToBeVisual: true,
    runScripts: `dangerously`,
  })
  const previous = captureDomGlobals()
  installDomWindow(dom.window)

  try {
    if (articleHasMath(markdown))
      await loadMathJax(dom.window, warnings)
    bindDomPurifyFactory(dom.window)

    const rendered = render()
    const output = dom.window.document.getElementById(`output`)
    if (!output)
      return rendered

    output.append(dom.window.document.createRange().createContextualFragment(rendered.html))
    await waitForHydration(output)
    stripUnresolved(output)
    expandCollapsedDiagramViewBoxes(output)
    materializeForeignObjectText(output)
    await prepareDiagramSvgsForWeChat(output)

    return { ...rendered, html: output.innerHTML }
  }
  finally {
    restoreDomGlobals(previous)
    dom.window.close()
  }
}
