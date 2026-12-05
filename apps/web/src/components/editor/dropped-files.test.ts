import { describe, expect, it } from 'vitest'
import { captureDroppedFiles, droppedEntryKind, fileItemsFromDrop } from './dropped-files'

function itemList<T>(items: T[]) {
  return {
    length: items.length,
    ...Object.fromEntries(items.map((item, index) => [index, item])),
    * [Symbol.iterator]() {
      yield* items
    },
  }
}

describe(`fileItemsFromDrop`, () => {
  it(`reads file items from a list that is not an array`, () => {
    const items = itemList([{ kind: `file` }, { kind: `string` }, { kind: `file` }])

    expect(Array.isArray(items)).toBe(false)
    expect(fileItemsFromDrop({ items })).toEqual([{ kind: `file` }, { kind: `file` }])
  })

  it(`returns nothing when the drop has no items`, () => {
    expect(fileItemsFromDrop(null)).toEqual([])
    expect(fileItemsFromDrop({})).toEqual([])
  })
})

describe(`dropped entries`, () => {
  it(`treats a directory handle as a folder when a file is also present`, () => {
    expect(droppedEntryKind({
      file: new File([], `notes`, { type: `` }),
      handle: { kind: `directory` },
    })).toBe(`directory`)
  })

  it(`keeps a plain file when the item has no directory handle`, () => {
    expect(droppedEntryKind({
      file: new File([`a`], `a.png`, { type: `image/png` }),
      handle: null,
    })).toBe(`file`)
  })

  it(`reads every file and starts every handle request before awaiting`, async () => {
    let release: (handle: { kind: string } | null) => void = () => {}
    const calls: string[] = []
    const items = itemList([
      {
        kind: `file`,
        getAsFile: () => {
          calls.push(`file-1`)
          return new File([`a`], `a.png`)
        },
        getAsFileSystemHandle: () => {
          calls.push(`handle-1`)
          return new Promise<{ kind: string } | null>((resolve) => {
            release = resolve
          })
        },
      },
      {
        kind: `file`,
        getAsFile: () => {
          calls.push(`file-2`)
          return new File([`b`], `b.png`)
        },
        getAsFileSystemHandle: () => {
          calls.push(`handle-2`)
          return Promise.resolve(null)
        },
      },
    ])

    const captured = captureDroppedFiles({ items })

    expect(calls).toEqual([`file-1`, `handle-1`, `file-2`, `handle-2`])
    expect(captured[0]?.file?.name).toBe(`a.png`)
    expect(captured[1]?.file?.name).toBe(`b.png`)
    release({ kind: `directory` })
    expect(droppedEntryKind({ file: captured[0]!.file, handle: await captured[0]!.handle })).toBe(`directory`)
  })
})
