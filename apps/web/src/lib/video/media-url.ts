const MAX_MEDIA_BYTES = 100 * 1024 * 1024

export function allowedMediaUrl(value: string | null | undefined): string | null {
  if (!value || !URL.canParse(value))
    return null
  const url = new URL(value)
  const host = url.hostname.toLowerCase()
  if (url.protocol !== `https:` || url.username || url.password)
    return null
  if (host !== `volces.com` && !host.endsWith(`.volces.com`))
    return null
  return url.href
}

export function mediaProxyUrls(target: string, options: {
  origin?: string
  hostname?: string
  base?: string
  api?: string
} = {}) {
  const query = `video-media?url=${encodeURIComponent(target)}`
  const urls: string[] = []
  if (options.origin) {
    const base = options.base?.endsWith(`/`) ? options.base : `${options.base || ``}/`
    urls.push(`${options.origin}${base}${query}`)
  }
  const preview = options.hostname?.match(/^doocs-md-preview-pr-(\d+)\.surge\.sh$/)
  if (preview)
    urls.push(`https://md-pr-${preview[1]}.doocs.workers.dev/${query}`)
  const api = options.api?.replace(/\/$/, ``)
  if (api)
    urls.push(`${api}/media?url=${encodeURIComponent(target)}`)
  return urls
}

export async function fetchAllowedMedia(target: string | null | undefined): Promise<Response> {
  const allowed = allowedMediaUrl(target)
  if (!allowed)
    return new Response(`Unsupported media URL`, { status: 400 })
  const upstream = await fetch(allowed, { redirect: `follow` })
  if (!upstream.ok)
    return new Response(`Media download failed`, { status: upstream.status })
  const type = upstream.headers.get(`content-type`) || `video/mp4`
  if (!/^(?:video\/|application\/octet-stream)/i.test(type))
    return new Response(`Not a video`, { status: 415 })
  const length = Number(upstream.headers.get(`content-length`) || 0)
  if (length > MAX_MEDIA_BYTES)
    return new Response(`Media too large`, { status: 413 })
  const body = await upstream.arrayBuffer()
  if (!body.byteLength || body.byteLength > MAX_MEDIA_BYTES)
    return new Response(`Media too large`, { status: 413 })
  return new Response(body, {
    headers: {
      'Content-Type': type,
      'Cache-Control': `no-store`,
      'Access-Control-Allow-Origin': `*`,
    },
  })
}
