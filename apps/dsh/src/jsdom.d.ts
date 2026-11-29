// jsdom 31 ships without its own declarations. This file is a script (no import/export)
// so the module name is a declaration, not an augmentation of the untyped package.
declare module 'jsdom' {
  export class JSDOM {
    window: {
      document: Document
      HTMLElement: typeof HTMLElement
      Node: typeof Node
      close: () => void
    }
    constructor(html: string)
  }
}
