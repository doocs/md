declare module 'dompurify' {
  interface DomPurifyInstance {
    addHook: (hook: string, callback: (node: Element) => void) => void
    sanitize: (dirty: string, config?: object) => string
  }

  const purify: DomPurifyInstance & ((root?: object) => DomPurifyInstance)
  export default purify
}

declare module '*.css?raw' {
  const content: string
  export default content
}

declare module '*.txt?raw' {
  const content: string
  export default content
}
