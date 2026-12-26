import { describe, expect, it } from 'vitest'
import { formatShortcutLabel } from './shortcut-key'

describe(`formatShortcutLabel`, () => {
  it(`joins chord keys with plus signs`, () => {
    expect(formatShortcutLabel([`Ctrl`, `Shift`, `.`])).toBe(`Ctrl+Shift+.`)
  })

  it(`keeps a single key unchanged`, () => {
    expect(formatShortcutLabel([`Esc`])).toBe(`Esc`)
  })

  it(`supports an alternate separator for non-chord lists`, () => {
    expect(formatShortcutLabel([`↑`, `↓`, `Enter`, `Esc`], ` `)).toBe(`↑ ↓ Enter Esc`)
  })
})
