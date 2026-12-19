// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest'
import { findAnchorElement, hashTargetId, scrollPreviewTarget } from './preview-anchor'

describe(`hashTargetId`, () => {
  it(`reads a fragment and leaves external links alone`, () => {
    expect(hashTargetId(`#fnDef-1`)).toBe(`fnDef-1`)
    expect(hashTargetId(`#a%20b`)).toBe(`a b`)
    expect(hashTargetId(`https://example.com`)).toBeNull()
    expect(hashTargetId(`#`)).toBeNull()
    expect(hashTargetId(null)).toBeNull()
  })
})

describe(`findAnchorElement`, () => {
  it(`stays inside the article when the same id exists earlier in the document`, () => {
    document.body.innerHTML = `
      <div id="history"><a id="fnDef-1">hidden</a></div>
      <section id="output"><a id="fnDef-1">visible</a></section>
    `
    const article = document.getElementById(`output`)!

    expect(findAnchorElement(article, `fnDef-1`)?.textContent).toBe(`visible`)
    expect(findAnchorElement(article, `missing`)).toBeNull()
  })
})

describe(`scrollPreviewTarget`, () => {
  it(`scrolls the preview container instead of a nested box that does not scroll`, () => {
    const scroller = document.createElement(`div`)
    const inner = document.createElement(`div`)
    const target = document.createElement(`a`)
    target.id = `fnDef-1`
    scroller.appendChild(inner)
    inner.appendChild(target)
    document.body.appendChild(scroller)

    scroller.style.overflowY = `auto`
    Object.defineProperty(scroller, `scrollHeight`, { value: 900 })
    Object.defineProperty(scroller, `clientHeight`, { value: 200 })
    scroller.scrollTop = 40
    scroller.getBoundingClientRect = () => ({ top: 10, left: 0, right: 0, bottom: 0, width: 0, height: 0, x: 0, y: 0, toJSON() {} })
    target.getBoundingClientRect = () => ({ top: 310, left: 0, right: 0, bottom: 0, width: 0, height: 0, x: 0, y: 0, toJSON() {} })
    const scrollTo = vi.fn()
    scroller.scrollTo = scrollTo

    scrollPreviewTarget(target, scroller)

    expect(scrollTo).toHaveBeenCalledWith({ top: 332, behavior: `smooth` })
    scroller.remove()
  })
})
