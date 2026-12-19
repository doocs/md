import type { Context } from 'hono'
import type { Env } from './types'

const MAX_MEDIA_BYTES = 100 * 1024 * 1024

function allowedMediaUrl(value: string | undefined): string | null {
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

export async function mediaHandler(c: Context<{ Bindings: Env }>) {
  const target = allowedMediaUrl(c.req.query(`url`))
  if (!target)
    return c.text(`Unsupported media URL`, 400)
  const upstream = await fetch(target, { redirect: `follow` })
  if (!upstream.ok)
    return new Response(`Media download failed`, { status: upstream.status })
  const type = upstream.headers.get(`content-type`) || `video/mp4`
  if (!/^(?:video\/|application\/octet-stream)/i.test(type))
    return c.text(`Not a video`, 415)
  const length = Number(upstream.headers.get(`content-length`) || 0)
  if (length > MAX_MEDIA_BYTES)
    return c.text(`Media too large`, 413)
  const body = await upstream.arrayBuffer()
  if (!body.byteLength || body.byteLength > MAX_MEDIA_BYTES)
    return c.text(`Media too large`, 413)
  return new Response(body, {
    headers: {
      'Content-Type': type,
      'Cache-Control': `no-store`,
    },
  })
}
