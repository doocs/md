// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { getPngCaptureOptions } from './png-capture'

describe(`getPngCaptureOptions`, () => {
  it(`keeps a failed image from aborting the whole capture`, () => {
    const options = getPngCaptureOptions()

    expect(options.onImageErrorHandler).toBeTypeOf(`function`)
    expect(() => options.onImageErrorHandler?.(new Event(`error`))).not.toThrow()
  })

  it(`allows full-length exports beyond the html-to-image 30 second default`, () => {
    expect(getPngCaptureOptions().timeout).toBeGreaterThan(30_000)
  })
})
