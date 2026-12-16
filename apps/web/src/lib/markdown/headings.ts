export interface MarkdownHeading {
  title: string
  level: number
  line: number
}

interface MarkdownDoc {
  lines: number
  line: (n: number) => { text: string }
}

export function extractMarkdownHeadings(doc: MarkdownDoc): MarkdownHeading[] {
  const items: MarkdownHeading[] = []
  let codeFenceChar = ``
  let codeFenceCount = 0
  let inFrontMatter = false
  let inHtmlComment = false

  for (let i = 1; i <= doc.lines; i++) {
    const text = doc.line(i).text
    const trimmed = text.trimStart()

    if (i === 1 && trimmed === `---`) {
      inFrontMatter = true
      continue
    }
    if (inFrontMatter) {
      if (trimmed === `---` || trimmed === `...`)
        inFrontMatter = false
      continue
    }

    if (codeFenceChar) {
      const closeMatch = trimmed.match(/^(`{3,}|~{3,})\s*$/)
      if (closeMatch && closeMatch[1][0] === codeFenceChar && closeMatch[1].length >= codeFenceCount) {
        codeFenceChar = ``
        codeFenceCount = 0
      }
      continue
    }
    if (inHtmlComment || /^ {0,3}<!--/.test(text)) {
      inHtmlComment = !text.includes(`-->`)
      continue
    }
    const openMatch = trimmed.match(/^(`{3,}|~{3,})/)
    if (openMatch) {
      codeFenceChar = openMatch[1][0]
      codeFenceCount = openMatch[1].length
      continue
    }

    const match = text.match(/^(\s{0,3})(#{1,6})\s+(.+)/)
    if (match) {
      const level = match[2].length
      const title = match[3].replace(/\s*#+\s*$/, ``).trim()
      items.push({ title, level, line: i })
    }
  }

  return items
}

/**
 * Lines that can open or close a region `extractMarkdownHeadings` skips,
 * or that are themselves ATX headings. Body edits do not match.
 */
export function lineCanAffectHeadingStructure(text: string): boolean {
  const trimmed = text.trimStart()
  if (trimmed === `---` || trimmed === `...`)
    return true
  if (/^(?:`{3,}|~{3,})/.test(trimmed))
    return true
  if (/^#{1,6}(?:\s|$)/.test(trimmed))
    return true
  if (/^ {0,3}<!--/.test(text) || text.includes(`-->`))
    return true
  return false
}

interface PosDoc {
  length: number
  lineAt: (pos: number) => { number: number }
  line: (n: number) => { text: string }
}

/** Whether any line touched by [from, to] can change the heading index. */
export function rangeCanAffectHeadingStructure(doc: PosDoc, from: number, to: number): boolean {
  if (doc.length === 0)
    return lineCanAffectHeadingStructure(doc.line(1).text)

  const startPos = Math.min(from, doc.length)
  const endPos = Math.min(Math.max(from, to), doc.length)
  const start = doc.lineAt(startPos).number
  const end = doc.lineAt(endPos).number
  for (let n = start; n <= end; n++) {
    if (lineCanAffectHeadingStructure(doc.line(n).text))
      return true
  }
  return false
}

export function computeHeadingBreadcrumbs(
  headings: MarkdownHeading[],
  currentLine: number,
): MarkdownHeading[] {
  const stack: MarkdownHeading[] = []
  for (const item of headings) {
    if (item.line > currentLine)
      break
    while (stack.length > 0 && stack[stack.length - 1].level >= item.level)
      stack.pop()
    stack.push(item)
  }
  return stack
}
