import { describe, expect, it } from 'vitest'
import { fileItemsFromDrop } from './dropped-files'

function itemList(items: { kind: string }[]) {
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
