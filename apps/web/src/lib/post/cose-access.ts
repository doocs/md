import type { CoseApi } from '@/types/cose'

type EditorWindow = EventTarget & { $cose?: CoseApi }

/** A grant may arrive long after the editor has mounted. */
export function observeCose(editor: EditorWindow, update: (api?: CoseApi) => void) {
  const ready = () => update(editor.$cose)
  // The extension may remove window.$cose later in this same event dispatch.
  const revoked = () => update(undefined)
  editor.addEventListener('cose-ready', ready)
  editor.addEventListener('cose-access-revoked', revoked)
  ready()
  return () => {
    editor.removeEventListener('cose-ready', ready)
    editor.removeEventListener('cose-access-revoked', revoked)
  }
}

export function coseSetupUrl(src: string | null | undefined, platform: 'devto' | 'wordpress' | 'halo' | 'substack', locale: string) {
  if (!src)
    return null
  try {
    const url = new URL(src)
    if (!['chrome-extension:', 'moz-extension:', 'safari-web-extension:'].includes(url.protocol)
      || !url.host || url.username || url.password || url.pathname !== `/${platform}-connect.html`) {
      return null
    }
    url.searchParams.set('lang', locale)
    return url
  }
  catch {
    return null
  }
}
