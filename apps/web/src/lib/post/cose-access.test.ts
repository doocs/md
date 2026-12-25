import type { CoseApi } from '@/types/cose'
import { describe, expect, it } from 'vitest'
import { coseSetupUrl, observeCose } from './cose-access'

describe('observeCose', () => {
  it('reads an installed bridge at startup and stops observing on unmount', () => {
    const api: CoseApi = {}
    const editor = Object.assign(new EventTarget(), { $cose: api })
    const updates: (CoseApi | undefined)[] = []
    const stop = observeCose(editor, bridge => updates.push(bridge))
    stop()
    editor.dispatchEvent(new Event('cose-access-revoked'))
    editor.dispatchEvent(new Event('cose-ready'))
    expect(updates).toHaveLength(1)
    expect(updates[0]).toBe(api)
  })

  it('handles a late grant, revocation before the bridge disappears, and a new grant', () => {
    const editor: EventTarget & { $cose?: CoseApi } = new EventTarget()
    const updates: (CoseApi | undefined)[] = []
    const stop = observeCose(editor, bridge => updates.push(bridge))
    expect(updates).toEqual([undefined])

    const first: CoseApi = {}
    editor.$cose = first
    editor.dispatchEvent(new Event('cose-ready'))
    expect(updates[1]).toBe(first)
    editor.dispatchEvent(new Event('cose-access-revoked'))
    expect(updates[2]).toBeUndefined()

    const next: CoseApi = {}
    editor.$cose = next
    editor.dispatchEvent(new Event('cose-ready'))
    expect(updates[3]).toBe(next)
    stop()
  })
})

describe('coseSetupUrl', () => {
  it.each(['chrome-extension', 'moz-extension', 'safari-web-extension'])('uses the %s form and editor language', (protocol) => {
    for (const platform of ['devto', 'wordpress', 'halo', 'substack'] as const) {
      const url = `${protocol}://extension-id/${platform}-connect.html`
      expect(coseSetupUrl(url, platform, 'zh-TW')?.href).toBe(`${url}?lang=zh-TW`)
    }
  })

  it.each([
    undefined,
    '/halo-connect.html',
    'https://example.org/halo-connect.html',
    'chrome-extension://extension-id/wordpress-connect.html',
    'moz-extension:///halo-connect.html',
    'safari-web-extension://user@example/halo-connect.html',
  ])('rejects non-extension or mismatched forms (%s)', (value) => {
    expect(coseSetupUrl(value, 'halo', 'ja-JP')).toBeNull()
  })
})
