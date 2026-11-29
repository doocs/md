/**
 * jsdom is enough for MathJax, Mermaid and the WeChat SVG pass, but a few
 * browser globals they touch are missing in Node. Install them for one render
 * and put the previous globals back afterwards.
 */

export interface DomSnapshot {
  document?: Document
  window?: unknown
  HTMLElement?: typeof HTMLElement
  SVGElement?: typeof SVGElement
  Element?: typeof Element
  Node?: typeof Node
  DOMParser?: typeof DOMParser
  XMLSerializer?: typeof XMLSerializer
  getComputedStyle?: typeof getComputedStyle
  requestAnimationFrame?: typeof requestAnimationFrame
  cancelAnimationFrame?: typeof cancelAnimationFrame
  CSSStyleSheet?: unknown
}

interface DomWindow {
  document: Document
  HTMLElement: typeof HTMLElement
  SVGElement: { prototype: object }
  Element: typeof Element
  Node: typeof Node
  DOMParser: typeof DOMParser
  XMLSerializer: typeof XMLSerializer
  getComputedStyle: typeof getComputedStyle
  requestAnimationFrame?: typeof requestAnimationFrame
  cancelAnimationFrame?: typeof cancelAnimationFrame
  CSSStyleSheet?: unknown
}

const GLOBAL_KEYS = [
  `document`,
  `window`,
  `HTMLElement`,
  `SVGElement`,
  `Element`,
  `Node`,
  `DOMParser`,
  `XMLSerializer`,
  `getComputedStyle`,
  `requestAnimationFrame`,
  `cancelAnimationFrame`,
  `CSSStyleSheet`,
] as const

function assignGlobal(key: string, value: unknown) {
  try {
    ;(globalThis as unknown as Record<string, unknown>)[key] = value
  }
  catch {
    // A few Node globals (navigator, for example) are getter-only.
  }
}

export function captureDomGlobals(): DomSnapshot {
  const globals = globalThis as unknown as Record<string, unknown>
  const snapshot = {} as Record<string, unknown>
  for (const key of GLOBAL_KEYS)
    snapshot[key] = globals[key]
  return snapshot as DomSnapshot
}

export function restoreDomGlobals(previous: DomSnapshot) {
  const globals = globalThis as unknown as Record<string, unknown>
  for (const key of GLOBAL_KEYS)
    assignGlobal(key, (previous as unknown as Record<string, unknown>)[key])
  // Drop keys that did not exist, so a later `typeof document` check stays false.
  for (const key of GLOBAL_KEYS) {
    if ((previous as unknown as Record<string, unknown>)[key] !== undefined)
      continue
    try {
      delete globals[key]
    }
    catch {
      assignGlobal(key, undefined)
    }
  }
}

/** Point the Node process at one jsdom window and fill the gaps Mermaid hits. */
export function installDomWindow(window: DomWindow) {
  installSvgShims(window)

  assignGlobal(`window`, window)
  assignGlobal(`document`, window.document)
  assignGlobal(`HTMLElement`, window.HTMLElement)
  assignGlobal(`SVGElement`, window.SVGElement)
  assignGlobal(`Element`, window.Element)
  assignGlobal(`Node`, window.Node)
  assignGlobal(`DOMParser`, window.DOMParser)
  assignGlobal(`XMLSerializer`, window.XMLSerializer)
  assignGlobal(`getComputedStyle`, window.getComputedStyle.bind(window))
  assignGlobal(`requestAnimationFrame`, window.requestAnimationFrame?.bind(window) ?? ((callback: FrameRequestCallback) => setTimeout(() => callback(Date.now()), 16)))
  assignGlobal(`cancelAnimationFrame`, window.cancelAnimationFrame?.bind(window) ?? ((id: number) => clearTimeout(id)))
  assignGlobal(`CSSStyleSheet`, window.CSSStyleSheet ?? globalThis.CSSStyleSheet)
  mirrorInnerTextToTextContent(window)
  installCanvasMeasure(window)

  const fonts = (window.document as Document & { fonts?: { forEach?: unknown } }).fonts
  if (!fonts || typeof fonts.forEach !== `function`) {
    try {
      ;(window.document as unknown as { fonts: { forEach: () => void } }).fonts = { forEach() {} }
    }
    catch {
      // jsdom may lock document.fonts; infographic then skips loaded faces.
    }
  }
}

export function installSvgShims(window: DomWindow) {
  const styleSheet = window.CSSStyleSheet ?? globalThis.CSSStyleSheet
  if (typeof styleSheet !== `function`) {
    class CSSStyleSheetShim {
      cssRules: { cssText: string }[] = []
      insertRule(rule: string, index = this.cssRules.length) {
        this.cssRules.splice(index, 0, { cssText: rule })
        return index
      }

      deleteRule(index: number) {
        this.cssRules.splice(index, 1)
      }

      replaceSync(text: string) {
        this.cssRules = [{ cssText: text }]
      }
    }
    assignGlobal(`CSSStyleSheet`, CSSStyleSheetShim)
    try {
      ;(window as unknown as { CSSStyleSheet: unknown }).CSSStyleSheet = CSSStyleSheetShim
    }
    catch {
      // jsdom may expose a getter-only CSSStyleSheet slot.
    }
  }

  patchDiagramMeasurement(window)
}

interface SvgBox {
  x: number
  y: number
  width: number
  height: number
}

/** CJK is roughly one em wide; Latin is a bit over half. */
function textWidth(text: string, fontSize: number): number {
  let width = 0
  for (const char of text)
    width += (char.codePointAt(0) ?? 0) > 255 ? fontSize : fontSize * 0.6
  return width
}

function fontSizeOf(element: Element): number {
  const style = element.getAttribute(`style`) ?? ``
  const styled = style.match(/font-size:\s*([\d.]+)px/)
  if (styled)
    return Number.parseFloat(styled[1]) || 16
  const attr = element.getAttribute(`font-size`)
  if (attr)
    return Number.parseFloat(attr) || 16
  return 16
}

function attributeBox(element: Element): SvgBox | null {
  const width = Number.parseFloat(element.getAttribute(`width`) || ``)
  const height = Number.parseFloat(element.getAttribute(`height`) || ``)
  if (!(width > 0) && !(height > 0))
    return null
  return {
    x: Number.parseFloat(element.getAttribute(`x`) || ``) || 0,
    y: Number.parseFloat(element.getAttribute(`y`) || ``) || 0,
    width: width > 0 ? width : 0,
    height: height > 0 ? height : 0,
  }
}

/**
 * jsdom reports 0 for text and HTML labels. Mermaid then lays the whole
 * flowchart out in a strip a few pixels tall. Estimate from the text instead.
 */
const SKIP_TEXT = new Set([`style`, `script`, `defs`, `marker`, `clippath`, `title`, `desc`])

function estimateContentBox(element: Element): SvgBox {
  if (SKIP_TEXT.has(element.localName))
    return { x: 0, y: 0, width: 0, height: 0 }

  const shaped = attributeBox(element)
  if (shaped && (element.localName === `rect` || element.localName === `image` || element.localName === `foreignobject`))
    return shaped

  if (element.children.length > 0 && (element.localName === `g` || element.localName === `svg` || element.localName === `a`)) {
    let minX = Infinity
    let minY = Infinity
    let maxX = -Infinity
    let maxY = -Infinity
    for (const child of element.children) {
      const box = estimateContentBox(child)
      if (box.width <= 0 && box.height <= 0)
        continue
      // Mermaid places each node with translate(); jsdom cannot resolve that.
      const transform = child.getAttribute(`transform`) ?? ``
      const moved = transform.match(/translate\(\s*([-\d.]+)(?:[,\s]+([-\d.]+))?\s*\)/)
      const dx = moved ? Number.parseFloat(moved[1]) || 0 : 0
      const dy = moved ? Number.parseFloat(moved[2] ?? `0`) || 0 : 0
      minX = Math.min(minX, box.x + dx)
      minY = Math.min(minY, box.y + dy)
      maxX = Math.max(maxX, box.x + box.width + dx)
      maxY = Math.max(maxY, box.y + box.height + dy)
    }
    if (minX !== Infinity)
      return { x: minX, y: minY, width: maxX - minX, height: maxY - minY }
  }

  const text = (element.textContent ?? ``).replace(/\s+/g, ` `).trim()
  const fontSize = fontSizeOf(element)
  if (!text)
    return shaped ?? { x: 0, y: 0, width: 0, height: 0 }
  return { x: 0, y: 0, width: Math.max(textWidth(text, fontSize), fontSize), height: fontSize * 1.5 }
}

/**
 * Mermaid positions nodes correctly, then asks jsdom for the SVG bounds and
 * gets a box that ignores `translate()`. The viewBox ends up as a small crop.
 * Rebuild it from the node rectangles once the diagram is in the document.
 */
export function expandCollapsedDiagramViewBoxes(root: ParentNode) {
  root.querySelectorAll(`svg`).forEach((svg) => {
    let minX = Infinity
    let minY = Infinity
    let maxX = -Infinity
    let maxY = -Infinity

    svg.querySelectorAll(`.node`).forEach((node) => {
      const transform = node.getAttribute(`transform`) ?? ``
      const moved = transform.match(/translate\(\s*([-\d.]+)(?:[,\s]+([-\d.]+))?\s*\)/)
      const rect = node.querySelector(`rect`)
      if (!moved || !rect)
        return
      const dx = Number.parseFloat(moved[1]) || 0
      const dy = Number.parseFloat(moved[2] ?? `0`) || 0
      const x = (Number.parseFloat(rect.getAttribute(`x`) || ``) || 0) + dx
      const y = (Number.parseFloat(rect.getAttribute(`y`) || ``) || 0) + dy
      const width = Number.parseFloat(rect.getAttribute(`width`) || ``) || 0
      const height = Number.parseFloat(rect.getAttribute(`height`) || ``) || 0
      if (width <= 0 || height <= 0)
        return
      minX = Math.min(minX, x)
      minY = Math.min(minY, y)
      maxX = Math.max(maxX, x + width)
      maxY = Math.max(maxY, y + height)
    })

    if (minX === Infinity)
      return

    const pad = 24
    const viewWidth = maxX - minX + pad * 2
    const viewHeight = maxY - minY + pad * 2
    svg.setAttribute(`viewBox`, `${minX - pad} ${minY - pad} ${viewWidth} ${viewHeight}`)
    svg.setAttribute(`width`, String(Math.ceil(viewWidth)))
    svg.setAttribute(`height`, String(Math.ceil(viewHeight)))
    svg.style.maxWidth = `${Math.ceil(viewWidth)}px`
  })
}

/**
 * jsdom's `innerText` setter does not create a text node, so serializing a
 * foreignObject drops the label. Keep the same string on `textContent`.
 */
function installCanvasMeasure(window: DomWindow) {
  const proto = (window as unknown as { HTMLCanvasElement?: { prototype: { getContext: (type: string) => unknown } } }).HTMLCanvasElement?.prototype
  if (!proto)
    return
  proto.getContext = function getContext(type: string) {
    if (type !== `2d`)
      return null
    const context: { font: string, measureText: (text: string) => { width: number } } = {
      font: `16px sans-serif`,
      measureText(text: string) {
        const sized = /([\d.]+)px/.exec(context.font)
        const size = sized ? Number.parseFloat(sized[1]) : 16
        return { width: textWidth(String(text), size || 16) }
      },
    }
    return context
  }
}

function mirrorInnerTextToTextContent(window: DomWindow) {
  const proto = (window as unknown as { HTMLElement?: { prototype: HTMLElement } }).HTMLElement?.prototype
  if (!proto || Object.hasOwn(proto, `innerText`))
    return
  // jsdom has no innerText. Assigning it creates an expando and never a text
  // node, so foreignObject labels disappear when the SVG is serialized.
  Object.defineProperty(proto, `innerText`, {
    configurable: true,
    enumerable: true,
    get(this: HTMLElement) {
      return this.textContent ?? ``
    },
    set(this: HTMLElement, value: string) {
      this.textContent = value == null ? `` : String(value)
    },
  })
}

function patchDiagramMeasurement(window: DomWindow) {
  const elementProto = (window as unknown as { Element?: { prototype: Element & { getBoundingClientRect: () => SvgBox } } }).Element?.prototype
  const rect = elementProto?.getBoundingClientRect
  if (elementProto && rect && !(rect as { mdMeasured?: boolean }).mdMeasured) {
    ;(elementProto as { getBoundingClientRect: (this: Element) => SvgBox }).getBoundingClientRect = function getBoundingClientRect(this: Element) {
      const box = rect.call(this)
      if (box.width > 1 || box.height > 1)
        return box
      if (!(this.textContent ?? ``).trim())
        return box
      const estimated = estimateContentBox(this)
      return {
        x: estimated.x,
        y: estimated.y,
        width: estimated.width,
        height: estimated.height,
        top: estimated.y,
        left: estimated.x,
        right: estimated.x + estimated.width,
        bottom: estimated.y + estimated.height,
      }
    }
    ;(elementProto.getBoundingClientRect as { mdMeasured?: boolean }).mdMeasured = true
  }

  const textProto = (window as unknown as { SVGTextContentElement?: { prototype: { getComputedTextLength?: () => number } } }).SVGTextContentElement?.prototype
  const textLength = textProto?.getComputedTextLength
  if (textProto && textLength && !(textLength as { mdMeasured?: boolean }).mdMeasured) {
    textProto.getComputedTextLength = function getComputedTextLength(this: Element) {
      const measured = textLength.call(this)
      if (measured > 0)
        return measured
      return textWidth(this.textContent ?? ``, fontSizeOf(this))
    }
    ;(textProto.getComputedTextLength as { mdMeasured?: boolean }).mdMeasured = true
  }

  const prototype = window.SVGElement?.prototype as { getBBox?: (this: Element) => SvgBox }
  if (prototype && !prototype.getBBox) {
    prototype.getBBox = function getBBox(this: Element) {
      return estimateContentBox(this)
    }
  }
}
