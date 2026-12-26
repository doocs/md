import { describe, expect, it } from 'vitest'
import {
  ensureLocaleMessages,
  isLocaleMessagesLoaded,
  prefetchLocaleMessages,
  setupI18n,
} from './index'

describe(`locale message loading`, () => {
  it(`treats the default locale as already loaded`, async () => {
    await setupI18n(`zh-CN`)
    expect(isLocaleMessagesLoaded(`zh-CN`)).toBe(true)
  })

  it(`loads a lazy locale once and reuses the in-flight request`, async () => {
    const i18n = await setupI18n(`zh-CN`)
    const first = ensureLocaleMessages(i18n, `en-US`)
    const second = ensureLocaleMessages(i18n, `en-US`)

    await Promise.all([first, second])

    expect(isLocaleMessagesLoaded(`en-US`)).toBe(true)
    expect(i18n.global.getLocaleMessage(`en-US`)).toMatchObject({
      footer: { toggleLanguage: `Switch language` },
    })
  })

  it(`prefetches every supported locale`, async () => {
    const i18n = await setupI18n(`zh-CN`)
    await prefetchLocaleMessages(i18n)

    expect(isLocaleMessagesLoaded(`zh-TW`)).toBe(true)
    expect(isLocaleMessagesLoaded(`ja-JP`)).toBe(true)
    expect(isLocaleMessagesLoaded(`pt-BR`)).toBe(true)
  })

  it(`keeps the pipe in document titles and descriptions`, async () => {
    const i18n = await setupI18n(`zh-CN`)
    const translate = i18n.global.t as (key: string) => string
    expect(translate(`meta.title`)).toBe(`微信 Markdown 编辑器 | Doocs`)
    expect(translate(`meta.description`)).toBe(`Wechat Markdown Editor | 一款高度简洁的微信 Markdown 编辑器`)
    expect(translate(`store.render.sliderHint`)).toBe(`<<< 左右滑动看更多 >>>`)
  })
})
