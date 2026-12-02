import { describe, expect, it } from 'vitest'
import { resolveCurrentPostId } from './post-current'

describe(`resolveCurrentPostId`, () => {
  const posts = [{ id: `a` }, { id: `b` }]

  it(`keeps the open post when it is still in the list`, () => {
    expect(resolveCurrentPostId(`b`, posts)).toBe(`b`)
  })

  it(`moves to the first post when the open one was removed`, () => {
    expect(resolveCurrentPostId(`gone`, posts)).toBe(`a`)
    expect(resolveCurrentPostId(``, [])).toBe(``)
  })
})
