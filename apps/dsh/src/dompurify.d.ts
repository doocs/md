// DOMPurify 3's Node build is a factory and ships types that this package does
// not depend on. Keep the declaration local so it does not replace the real
// module types used by the editor and the VS Code extension.
declare module 'dompurify' {
  interface DomPurifyInstance {
    addHook: (hook: string, callback: (node: Element) => void) => void
    sanitize: (dirty: string, config?: object) => string
  }

  const purify: DomPurifyInstance & ((root?: object) => DomPurifyInstance)
  export default purify
}
