export interface Cue {
  start: number
  end: number
  lines: string[]
}

// TTS supplies a single audio file per shot, without word timestamps. Allocate
// its duration by text length, using the same two-line pages for SRT and canvas.
export function captionCues(caption: string, duration: number, fits: (line: string) => boolean): Cue[] {
  const lines: string[] = []
  let line = ``
  for (const char of caption.trim().replace(/\s+/gu, ` `)) {
    if (line && !fits(line + char)) {
      const space = line.lastIndexOf(` `)
      const split = char !== ` ` && space > 0 ? space : line.length
      lines.push(line.slice(0, split))
      line = line.slice(split).trimStart()
    }
    line = (line + char).trimStart()
  }
  if (line)
    lines.push(line)

  const pages: string[][] = []
  for (let i = 0; i < lines.length; i += 2)
    pages.push(lines.slice(i, i + 2))

  const weights = pages.map(page => Array.from(page.join(``)).length)
  const total = weights.reduce((sum, length) => sum + length, 0)
  let consumed = 0
  return pages.map((lines, index) => {
    const start = duration * consumed / total
    consumed += weights[index]
    return { start, end: duration * consumed / total, lines }
  })
}

function timestamp(seconds: number) {
  const ms = Math.round(seconds * 1000)
  const pad = (value: number) => String(Math.floor(value)).padStart(2, `0`)
  return `${pad(ms / 3600000)}:${pad(ms / 60000 % 60)}:${pad(ms / 1000 % 60)},${String(ms % 1000).padStart(3, `0`)}`
}

export function toSrt(cues: Cue[]) {
  return cues.map(({ start, end, lines }, index) =>
    `${index + 1}\n${timestamp(start)} --> ${timestamp(end)}\n${lines.join(`\n`)}\n`,
  ).join(`\n`)
}
