import { describe, expect, it } from 'vitest'
import { computeHeadingBreadcrumbs, extractMarkdownHeadings, lineCanAffectHeadingStructure, rangeCanAffectHeadingStructure } from './headings'

function mockDoc(lines: string[]) {
  return {
    lines: lines.length,
    line: (n: number) => ({ text: lines[n - 1] ?? `` }),
  }
}

describe(`extractMarkdownHeadings`, () => {
  it(`extracts ATX headings`, () => {
    const doc = mockDoc([
      `# Title`,
      `## Section`,
      `plain text`,
    ])
    expect(extractMarkdownHeadings(doc)).toEqual([
      { title: `Title`, level: 1, line: 1 },
      { title: `Section`, level: 2, line: 2 },
    ])
  })

  it(`ignores headings inside fenced code blocks`, () => {
    const doc = mockDoc([
      `# Real`,
      `\`\`\``,
      `# Not a heading`,
      `\`\`\``,
      `## After code`,
    ])
    expect(extractMarkdownHeadings(doc)).toEqual([
      { title: `Real`, level: 1, line: 1 },
      { title: `After code`, level: 2, line: 5 },
    ])
  })

  it(`ignores headings inside front matter`, () => {
    const doc = mockDoc([
      `---`,
      `title: "# Fake"`,
      `---`,
      `# Body`,
    ])
    expect(extractMarkdownHeadings(doc)).toEqual([
      { title: `Body`, level: 1, line: 4 },
    ])
  })

  it(`ignores commented headings while preserving navigation positions`, () => {
    const doc = mockDoc([
      `# Article`,
      `## Section`,
      `<!--`,
      `## Hidden draft`,
      `-->`,
      `## Section`,
    ])
    const headings = extractMarkdownHeadings(doc)
    expect(headings).toEqual([
      { title: `Article`, level: 1, line: 1 },
      { title: `Section`, level: 2, line: 2 },
      { title: `Section`, level: 2, line: 6 },
    ])
    expect(computeHeadingBreadcrumbs(headings, 4)).toEqual(headings.slice(0, 2))
    expect(computeHeadingBreadcrumbs(headings, 6)).toEqual([headings[0], headings[2]])
  })

  it.each([`\`\`\``, `~~~`])(`keeps comments and %s code fences independent`, (fence) => {
    const doc = mockDoc([
      `# Before`,
      `<!--`,
      `## Hidden draft`,
      fence,
      `-->`,
      `## After comment`,
      fence,
      `<!--`,
      `## Code example`,
      fence,
      `## After code`,
    ])
    expect(extractMarkdownHeadings(doc)).toEqual([
      { title: `Before`, level: 1, line: 1 },
      { title: `After comment`, level: 2, line: 6 },
      { title: `After code`, level: 2, line: 11 },
    ])
  })

  it(`handles single-line and unclosed block comments`, () => {
    const doc = mockDoc([
      `# Before`,
      `<!-- draft -->`,
      `## After`,
      `   <!--`,
      `## Hidden draft`,
    ])
    expect(extractMarkdownHeadings(doc)).toEqual([
      { title: `Before`, level: 1, line: 1 },
      { title: `After`, level: 2, line: 3 },
    ])
  })

  it.each([`Text \`<!--\``, `Text <!--`, `    <!--`, `\t<!--`])(`does not start a block comment at %s`, (text) => {
    const doc = mockDoc([text, ``, `## After`])
    expect(extractMarkdownHeadings(doc)).toEqual([
      { title: `After`, level: 2, line: 3 },
    ])
  })
})

describe(`computeHeadingBreadcrumbs`, () => {
  const headings = [
    { title: `A`, level: 1, line: 1 },
    { title: `B`, level: 2, line: 5 },
    { title: `C`, level: 2, line: 10 },
    { title: `D`, level: 3, line: 15 },
  ]

  it(`builds nested breadcrumb stack`, () => {
    expect(computeHeadingBreadcrumbs(headings, 12)).toEqual([
      { title: `A`, level: 1, line: 1 },
      { title: `C`, level: 2, line: 10 },
    ])
  })

  it(`includes deeper heading when cursor is on it`, () => {
    expect(computeHeadingBreadcrumbs(headings, 16)).toEqual([
      { title: `A`, level: 1, line: 1 },
      { title: `C`, level: 2, line: 10 },
      { title: `D`, level: 3, line: 15 },
    ])
  })
})

function mockPosDoc(lines: string[]) {
  const starts: number[] = []
  let offset = 0
  for (const line of lines) {
    starts.push(offset)
    offset += line.length + 1
  }
  const length = Math.max(0, offset - 1)
  return {
    length,
    lineAt(pos: number) {
      const clamped = Math.min(Math.max(pos, 0), length)
      let number = 1
      for (let i = 0; i < starts.length; i++) {
        const next = starts[i + 1] ?? length + 1
        if (clamped < next) {
          number = i + 1
          break
        }
      }
      return { number }
    },
    line: (n: number) => ({ text: lines[n - 1] ?? `` }),
  }
}

describe(`lineCanAffectHeadingStructure`, () => {
  it(`ignores paragraph text`, () => {
    expect(lineCanAffectHeadingStructure(`hello world`)).toBe(false)
    expect(lineCanAffectHeadingStructure(`#NotAHeading`)).toBe(false)
  })

  it(`matches headings, fences, front matter, and comments`, () => {
    expect(lineCanAffectHeadingStructure(`## Section`)).toBe(true)
    expect(lineCanAffectHeadingStructure(`#`)).toBe(true)
    expect(lineCanAffectHeadingStructure(`\`\`\`ts`)).toBe(true)
    expect(lineCanAffectHeadingStructure(`---`)).toBe(true)
    expect(lineCanAffectHeadingStructure(`<!--`)).toBe(true)
    expect(lineCanAffectHeadingStructure(`end -->`)).toBe(true)
  })
})

describe(`rangeCanAffectHeadingStructure`, () => {
  it(`skips an edit inside a paragraph`, () => {
    const before = mockPosDoc([`# Title`, ``, `hello world`])
    const after = mockPosDoc([`# Title`, ``, `hello worlds`])
    const from = `# Title\n\n`.length
    expect(rangeCanAffectHeadingStructure(before, from, from + `hello world`.length)).toBe(false)
    expect(rangeCanAffectHeadingStructure(after, from, from + `hello worlds`.length)).toBe(false)
  })

  it(`rescans when the edited line is a heading`, () => {
    const doc = mockPosDoc([`# Title`, `body`])
    expect(rangeCanAffectHeadingStructure(doc, 2, 5)).toBe(true)
  })
})
