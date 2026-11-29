// jsdom 31 ships without its own declarations. This file is a script (no import/export)
// so the module name is a declaration, not an augmentation of the untyped package.
declare module 'jsdom' {
  interface JsdomDomWindow {
    document: Document
    HTMLElement: typeof HTMLElement
    SVGElement: typeof SVGElement
    Element: typeof Element
    Node: typeof Node
    DOMParser: typeof DOMParser
    XMLSerializer: typeof XMLSerializer
    getComputedStyle: typeof getComputedStyle
    requestAnimationFrame: typeof requestAnimationFrame
    cancelAnimationFrame: typeof cancelAnimationFrame
    close: () => void
  }

  export class JSDOM {
    window: JsdomDomWindow
    constructor(html: string, options?: {
      url?: string
      pretendToBeVisual?: boolean
      runScripts?: 'dangerously' | 'outside-only'
    })
  }
}
