/**
 * Diagram markup that must reach the output unsanitized (DOMPurify drops
 * foreignObject content) is wrapped in comment delimiters and restored after
 * sanitizing. The delimiters carry a random token: with fixed text, anyone
 * could write the same comments in Markdown and have arbitrary HTML restored
 * untouched.
 */
function createToken(): string {
  const bytes = new Uint8Array(16)
  // getRandomValues, unlike randomUUID, also exists on plain-http origins.
  if (globalThis.crypto?.getRandomValues)
    globalThis.crypto.getRandomValues(bytes)
  else
    bytes.forEach((_, i) => bytes[i] = Math.floor(Math.random() * 256))
  return Array.from(bytes, byte => byte.toString(16).padStart(2, `0`)).join(``)
}

const TOKEN = createToken()
const START = `<!--md-protected:${TOKEN}-->`
const END = `<!--/md-protected:${TOKEN}-->`
const PROTECTED_BLOCK_REGEX = new RegExp(`${START}([\\s\\S]*?)${END}`, `g`)
const PLACEHOLDER_REGEX = new RegExp(`<span data-md-protected="${TOKEN}-(\\d+)"></span>`, `g`)

/** Mark trusted, renderer-generated HTML so `sanitizeHtml` leaves it as is. */
export function protectHtml(html: string): string {
  return `${START}${html}${END}`
}

/**
 * Swap protected blocks for placeholders that survive sanitizing. `restore`
 * puts the blocks back without their delimiters, so the token never appears
 * in rendered output.
 */
export function extractProtectedHtml(html: string): { html: string, restore: (sanitized: string) => string } {
  const blocks: string[] = []
  const extracted = html.replace(PROTECTED_BLOCK_REGEX, (_, inner: string) => {
    blocks.push(inner)
    return `<span data-md-protected="${TOKEN}-${blocks.length - 1}"></span>`
  })

  return {
    html: extracted,
    restore: sanitized => sanitized.replace(PLACEHOLDER_REGEX, (_, index: string) => blocks[Number(index)] ?? ``),
  }
}
